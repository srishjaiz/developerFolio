#!/usr/bin/env node
/**
 * Shared Conventional Commits + Conventional Branch helpers.
 * Source of truth: conventions.meta.json
 */
const fs = require("fs");
const path = require("path");
const {execSync} = require("child_process");

function findRepoRoot() {
  if (process.env.GROK_WORKSPACE_ROOT) {
    return process.env.GROK_WORKSPACE_ROOT;
  }
  if (process.env.CLAUDE_PROJECT_DIR) {
    return process.env.CLAUDE_PROJECT_DIR;
  }
  let dir = process.cwd();
  for (let i = 0; i < 12; i += 1) {
    if (fs.existsSync(path.join(dir, "conventions.meta.json"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  return path.resolve(__dirname, "..");
}

function loadMeta() {
  const metaPath = path.join(findRepoRoot(), "conventions.meta.json");
  return JSON.parse(fs.readFileSync(metaPath, "utf8"));
}

function branchTypeValues(meta) {
  const values = [];
  meta.branch.types.forEach(type => {
    values.push(type.value);
    (type.aliases || []).forEach(alias => values.push(alias));
  });
  (meta.branch.aiTypes || []).forEach(type => values.push(type));
  return values;
}

function commitTypeValues(meta) {
  return meta.commit.types.map(type => type.value);
}

function isValidBranchName(name, meta = loadMeta()) {
  if (!name || name === "HEAD") {
    return {ok: true, skipped: true};
  }

  if (meta.branch.trunk.includes(name)) {
    return {ok: true};
  }

  const botPattern = new RegExp(`^(${meta.branch.bots.join("|")})/.+$`);
  if (botPattern.test(name)) {
    return {ok: true};
  }

  const types = branchTypeValues(meta).join("|");
  const segment = "[a-z0-9]+(\\.[a-z0-9]+)*";
  const description = `${segment}(-${segment})*`;
  const prefixed = new RegExp(`^(${types})/${description}$`);
  if (prefixed.test(name)) {
    return {ok: true};
  }

  return {
    ok: false,
    reason: branchHelp(name, meta)
  };
}

function branchHelp(name, meta = loadMeta()) {
  const types = meta.branch.types
    .map(type =>
      type.aliases && type.aliases.length
        ? `${type.value}|${type.aliases.join("|")}`
        : type.value
    )
    .join(", ");
  return [
    `Invalid branch name: '${name}'`,
    "",
    `Use Conventional Branch: ${meta.branch.format}`,
    "",
    `Allowed types: ${types}`,
    "",
    "Examples:",
    ...meta.branch.examples.map(example => `  ${example}`),
    "",
    "Rules:",
    "  - lowercase letters, numbers, hyphens, and dots only",
    "  - no underscores, spaces, or consecutive separators",
    "  - description cannot start or end with '-' or '.'",
    "",
    `See ${meta.branch.spec} and CONTRIBUTING.md.`
  ].join("\n");
}

function isValidCommitMessage(message, meta = loadMeta()) {
  const header = String(message || "")
    .split(/\r?\n/)[0]
    .trim();

  if (!header) {
    return {ok: false, reason: commitHelp("(empty commit message)", meta)};
  }

  if (header.length > meta.commit.headerMaxLength) {
    return {
      ok: false,
      reason: commitHelp(
        `header is ${header.length} characters (max ${meta.commit.headerMaxLength})`,
        meta
      )
    };
  }

  const types = commitTypeValues(meta).join("|");
  const pattern = new RegExp(`^(${types})(\\([a-zA-Z0-9/_.-]+\\))?(!)?: (.+)$`);
  const match = header.match(pattern);
  if (!match) {
    return {ok: false, reason: commitHelp(header, meta)};
  }

  const subject = match[4];
  if (/^[A-Z]/.test(subject)) {
    return {
      ok: false,
      reason: commitHelp(
        `subject must not start with an uppercase letter: "${subject}"`,
        meta
      )
    };
  }
  if (/\.$/.test(subject)) {
    return {
      ok: false,
      reason: commitHelp("subject must not end with a period", meta)
    };
  }

  return {ok: true};
}

function commitHelp(detail, meta = loadMeta()) {
  const types = commitTypeValues(meta).join(", ");
  return [
    `Invalid commit message: ${detail}`,
    "",
    `Use Conventional Commits: ${meta.commit.format}`,
    "",
    `Allowed types: ${types}`,
    "",
    "Examples:",
    ...meta.commit.examples.map(example => `  ${example}`),
    "",
    "Rules:",
    "  - type is lowercase",
    "  - description is imperative and does not start with an uppercase letter",
    "  - do not end the subject with a period",
    `  - keep the header at or under ${meta.commit.headerMaxLength} characters`,
    "",
    `See ${meta.commit.spec} and CONTRIBUTING.md.`
  ].join("\n");
}

function tokenize(command) {
  const tokens = [];
  const value = String(command || "");
  let current = "";
  let quote = null;
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (quote) {
      if (char === "\\" && quote === '"') {
        current += value[i + 1] || "";
        i += 1;
        continue;
      }
      if (char === quote) {
        quote = null;
        continue;
      }
      current += char;
      continue;
    }
    if (char === "'" || char === '"') {
      quote = char;
      continue;
    }
    if (/\s/.test(char)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    if (char === "\\" && value[i + 1]) {
      current += value[i + 1];
      i += 1;
      continue;
    }
    current += char;
  }
  if (current) {
    tokens.push(current);
  }
  return tokens;
}

function skipGitGlobalOptions(tokens, startIndex) {
  let index = startIndex;
  while (index < tokens.length) {
    const token = tokens[index];
    if (
      token === "-C" ||
      token === "-c" ||
      token === "--git-dir" ||
      token === "--work-tree" ||
      token === "--namespace" ||
      token === "--config-env"
    ) {
      index += 2;
      continue;
    }
    if (
      token.startsWith("--git-dir=") ||
      token.startsWith("--work-tree=") ||
      token.startsWith("--namespace=") ||
      (token.startsWith("-c") && token.includes("="))
    ) {
      index += 1;
      continue;
    }
    break;
  }
  return index;
}

function extractCreatedBranch(command) {
  const tokens = tokenize(command);
  for (let i = 0; i < tokens.length; i += 1) {
    if (tokens[i] !== "git") {
      continue;
    }
    const subIndex = skipGitGlobalOptions(tokens, i + 1);
    const subcommand = tokens[subIndex];
    if (subcommand === "checkout" || subcommand === "switch") {
      for (let j = subIndex + 1; j < tokens.length; j += 1) {
        if (
          tokens[j] === "-b" ||
          tokens[j] === "-B" ||
          tokens[j] === "-c" ||
          tokens[j] === "-C" ||
          tokens[j] === "--create" ||
          tokens[j] === "--force-create"
        ) {
          return tokens[j + 1] || "";
        }
      }
    }
    if (subcommand === "branch") {
      const args = tokens.slice(subIndex + 1);
      const managesExisting = args.some(token =>
        /^(?:-[dDmlcCvaur]|--delete|--move|--copy|--list|--remotes|--all|--verbose|--unset-upstream|--set-upstream-to|--edit-description|--merged|--no-merged|--show-current|--contains)/.test(
          token
        )
      );
      if (managesExisting) {
        return "";
      }
      const names = args.filter(token => !token.startsWith("-"));
      if (names.length === 1) {
        return names[0];
      }
    }
  }
  return "";
}

function extractCommitMessages(command) {
  const tokens = tokenize(command);
  const messages = [];
  let sawCommit = false;
  for (let i = 0; i < tokens.length; i += 1) {
    if (tokens[i] === "git") {
      const subIndex = skipGitGlobalOptions(tokens, i + 1);
      if (tokens[subIndex] === "commit") {
        sawCommit = true;
      }
    }
    if (!sawCommit) {
      continue;
    }
    if (tokens[i] === "-m" || tokens[i] === "--message") {
      messages.push(tokens[i + 1] || "");
      i += 1;
      continue;
    }
    if (tokens[i].startsWith("--message=")) {
      messages.push(tokens[i].slice("--message=".length));
    }
  }
  return {sawCommit, message: messages.join("\n\n")};
}

function inspectGitCommand(command, meta = loadMeta()) {
  const createdBranch = extractCreatedBranch(command);
  if (createdBranch) {
    const result = isValidBranchName(createdBranch, meta);
    if (!result.ok) {
      return {decision: "deny", reason: result.reason};
    }
  }

  const commit = extractCommitMessages(command);
  if (commit.sawCommit && commit.message) {
    const result = isValidCommitMessage(commit.message, meta);
    if (!result.ok) {
      return {decision: "deny", reason: result.reason};
    }
  }

  return {decision: "allow"};
}

function currentBranchName() {
  try {
    return execSync("git rev-parse --abbrev-ref HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch (error) {
    return "";
  }
}

function printAgentContext(meta = loadMeta()) {
  return [
    "Git conventions for this repository (see conventions.meta.json):",
    "",
    `Branches: ${meta.branch.format}`,
    `  examples: ${meta.branch.examples.slice(0, 3).join(", ")}`,
    `Commits and PR titles: ${meta.commit.format}`,
    `  examples: ${meta.commit.examples.slice(0, 2).join("; ")}`,
    "",
    "Do not use ad-hoc names like init_changes or Updated Dockerfile."
  ].join("\n");
}

function main(argv) {
  const meta = loadMeta();
  const command = argv[2];
  if (command === "branch") {
    const name = argv[3] || process.env.BRANCH_NAME || currentBranchName();
    const result = isValidBranchName(name, meta);
    if (!result.ok) {
      console.error(result.reason);
      process.exit(1);
    }
    if (!result.skipped) {
      console.log(`Branch name '${name}' is valid.`);
    }
    return;
  }
  if (command === "commit") {
    const message = argv.slice(3).join(" ") || fs.readFileSync(0, "utf8");
    const result = isValidCommitMessage(message, meta);
    if (!result.ok) {
      console.error(result.reason);
      process.exit(1);
    }
    console.log("Commit message is valid.");
    return;
  }
  if (command === "git-command") {
    const result = inspectGitCommand(argv.slice(3).join(" "), meta);
    if (result.decision === "deny") {
      console.error(result.reason);
      process.exit(1);
    }
    console.log("Git command is valid.");
    return;
  }
  if (command === "context") {
    console.log(printAgentContext(meta));
    return;
  }
  console.error(
    "Usage: conventions.js <branch [name]|commit [message]|git-command <cmd>|context>"
  );
  process.exit(2);
}

module.exports = {
  loadMeta,
  isValidBranchName,
  isValidCommitMessage,
  inspectGitCommand,
  printAgentContext,
  commitTypeValues,
  branchTypeValues
};

if (require.main === module) {
  main(process.argv);
}
