const {commitTypeValues, loadMeta} = require("./scripts/conventions");

const meta = loadMeta();

module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", meta.commit.headerMaxLength],
    "type-enum": [2, "always", commitTypeValues(meta)]
  }
};
