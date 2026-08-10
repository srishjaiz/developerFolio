#!/usr/bin/env node
/**
 * Grok PreToolUse hook: block git commits and branch creation that
 * do not match conventions.meta.json.
 */
const fs = require("fs");
const path = require("path");

function resolveConventions() {
  const root =
    process.env.GROK_WORKSPACE_ROOT ||
    process.env.CLAUDE_PROJECT_DIR ||
    path.resolve(__dirname, "..", "..", "..");
  return require(path.join(root, "scripts", "conventions.js"));
}

function allow() {
  process.stdout.write(`${JSON.stringify({decision: "allow"})}\n`);
  process.exit(0);
}

function deny(reason) {
  process.stdout.write(`${JSON.stringify({decision: "deny", reason})}\n`);
  process.exit(2);
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => {
  raw += chunk;
});
process.stdin.on("end", () => {
  try {
    const event = raw.trim() ? JSON.parse(raw) : {};
    const command =
      (event.toolInput && (event.toolInput.command || event.toolInput.cmd)) ||
      "";
    if (!command) {
      allow();
      return;
    }
    const {inspectGitCommand} = resolveConventions();
    const result = inspectGitCommand(command);
    if (result.decision === "deny") {
      deny(result.reason);
    }
    allow();
  } catch (error) {
    // Fail open so a parser bug does not block unrelated shell work.
    allow();
  }
});
