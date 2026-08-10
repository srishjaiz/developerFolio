# Agent conventions

Use `conventions.meta.json` as the source of truth.

## Branch names (Conventional Branch)

```
<type>/<short-kebab-description>
```

Examples: `feature/add-dark-mode`, `fix/resume-download-path`, `ci/add-pipeline-and-conventions`, `release/v1.2.0`

Do not use `init_changes`, `Fix/Resume`, or underscores.

## Commit messages and PR titles (Conventional Commits)

```
<type>(<optional-scope>): <description>
```

Examples: `feat(header): add dark mode toggle`, `fix(resume): correct download path`

Do not start the subject with an uppercase letter or end it with a period.
