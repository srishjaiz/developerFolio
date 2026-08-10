#!/usr/bin/env node
/**
 * Grok SessionStart hook: remind the agent of branch and commit formats.
 */
const path = require("path");

const root =
  process.env.GROK_WORKSPACE_ROOT ||
  process.env.CLAUDE_PROJECT_DIR ||
  path.resolve(__dirname, "..", "..", "..");
const {printAgentContext} = require(path.join(
  root,
  "scripts",
  "conventions.js"
));

process.stdout.write(
  `${JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: printAgentContext()
    }
  })}\n`
);
