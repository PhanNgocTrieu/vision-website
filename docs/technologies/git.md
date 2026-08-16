# Git

## What is it?

**Git** records snapshots of the project. **GitHub** (or similar) stores the remote copy. Vercel often deploys from Git.

This is not a Node library; it is how you collaborate.

## Why this project uses it

- History of schema and RBAC changes
- Preview deploys per branch
- `AGENTS.md`: branch `feature/...` or `bugfix/...`; Conventional Commits; **never** force-push or commit to `main`

## How to install

- macOS: `xcode-select --install` or `brew install git`
- Windows: [Git for Windows](https://git-scm.com)
- Linux: `sudo apt install git`

```bash
git -v
```

Do **not** let an agent change `git config` unless you ask.

## How to use — basic

```bash
git status
git diff
git checkout -b feature/people-filters
git add src/server/people/queries.ts tests/server/...
git commit -m "feat(people): filter directory by org unit"
```

Commit format: `feat(ui): add navbar button`, `fix(rbac): scope dept_leader`.

## How to use — this repo (intermediate)

- Never commit `.env.local`
- `package-lock.json` **should** be committed
- Ask before `src/db/` changes — even on a feature branch, schema is sensitive

## Advanced / real world

- PRs via `gh pr create` when asked
- Rebase vs merge: follow the team; no `--force` to `main`
- Hooks: if commit fails, **fix and new commit**, do not skip hooks

## How to fix it

| Problem | Fix |
|---|---|
| Detached HEAD | `git switch feature/...` |
| Accidental secret commit | Rotate the secret; do not only `git rm` |
| Merge conflict in `schema.ts` | Ask; do not invent columns |

Diagrams of git flow are in many tutorials; this church cares more about **not putting passwords in Git**.
