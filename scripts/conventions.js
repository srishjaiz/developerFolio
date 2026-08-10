#!/usr/bin/env node
/**
 * Shared Conventional Commits + Conventional Branch helpers.
 * Source of truth: conventions.meta.json
 */
const fs = require("fs");
const path = require("path");
const {execSync} = require("child_process");

function findRepoRoot() {
  let dir = __dirname;
  for (let i = 0; i < 8; i += 1) {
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
  console.error("Usage: conventions.js <branch [name]|commit [message]>");
  process.exit(2);
}

module.exports = {
  loadMeta,
  isValidBranchName,
  isValidCommitMessage,
  commitTypeValues,
  branchTypeValues
};

if (require.main === module) {
  main(process.argv);
}
