# Contributing

This project uses **[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)** for commit messages and PR titles, and **[Conventional Branch](https://conventionalbranch.org/)** for branch names. The shared source of truth is [`conventions.meta.json`](conventions.meta.json). GitHub Actions, Husky, and Grok project hooks all read that file.

## Branch names

```
<type>/<short-kebab-description>
```

| Type | Use for |
| --- | --- |
| `feature` / `feat` | New functionality |
| `bugfix` / `fix` | Bug fixes |
| `hotfix` | Urgent production fixes |
| `release` | Release preparation (`release/v1.2.0`) |
| `chore` | Dependencies, tooling, maintenance |
| `docs` | Documentation only |
| `refactor` | Code restructuring without behavior change |
| `test` | Tests only |
| `ci` | CI/CD and pipeline changes |

Rules:

- lowercase letters, numbers, hyphens, and dots only
- no underscores, spaces, or consecutive separators
- description cannot start or end with `-` or `.`
- trunk branches `master`, `main`, `develop`, and `gh-pages` are allowed without a prefix

Examples:

```text
feature/add-dark-mode
fix/resume-download-path
chore/update-dependencies
ci/add-pipeline-and-conventions
docs/update-readme
release/v1.2.0
```

Invalid: `Fix/Resume`, `feature/new_login`, `init_changes`, `feature/-login`

Create a branch from `master`:

```bash
git checkout master
git pull
git checkout -b feature/your-change
```

## Commit messages

```
<type>(<optional-scope>): <description>

[optional body]

[optional footer(s)]
```

Allowed types (Angular / `@commitlint/config-conventional`):

| Type | Use for |
| --- | --- |
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting only (no logic change) |
| `refactor` | Code change that is not a fix or feature |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `build` | Build system or dependencies |
| `ci` | CI configuration |
| `chore` | Maintenance that does not touch src or tests |
| `revert` | Revert a previous commit |

Rules:

- type is lowercase
- description is imperative ("add", not "added" or "adds")
- do not capitalize the first letter of the description
- do not end the subject with a period
- keep the header at or under 100 characters
- breaking changes use `!` after the type/scope and/or a `BREAKING CHANGE:` footer

Examples:

```text
feat(header): add dark mode toggle
fix(resume): correct download path
docs: document branch and commit conventions
ci: add format, test, and build pipeline
chore: update prettier
feat(api)!: drop support for unauthenticated requests

BREAKING CHANGE: GitHub token is now required when USE_GITHUB_DATA is true.
```

Local commits are linted by [commitlint](https://commitlint.js.org/) via a Husky `commit-msg` hook.

## Pull request titles

PR titles must follow the same Conventional Commits format as commit messages, because squash merges use the PR title as the commit subject.

```text
feat(header): add dark mode toggle
```

## Local checks

After `npm install`, Husky installs git hooks:

- **pre-commit** — Prettier via lint-staged
- **commit-msg** — Conventional Commits via commitlint
- **pre-push** — branch name via `scripts/validate-branch-name.sh`

Grok project hooks in `.grok/hooks/` also block non-conforming `git commit` and `git checkout -b` / `git switch -c` commands. Trust the folder with `/hooks-trust` so they run.

Useful commands:

```bash
npm run check-format
npm run format
npm test -- --watchAll=false
npm run lint:branch
npm run build
```

To inspect a commit message without committing:

```bash
echo "feat(header): add dark mode toggle" | npx commitlint
```

## CI/CD

| Workflow | When | What |
| --- | --- | --- |
| `CI` | every push and pull request | Prettier, unit tests, production build, commitlint on PRs |
| `Conventions` | pull requests | PR title and branch name |
| `Build and Deploy` | push to `master`, weekly schedule, or manual dispatch | build and publish GitHub Pages |

Please keep pull requests focused and complete the PR template.
