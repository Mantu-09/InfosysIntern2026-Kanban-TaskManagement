# Release Checklist

Use this checklist before pushing to GitHub.

## 1) Repository Hygiene

- [ ] Confirm `NEWPROJECT` is the primary project root.
- [ ] Confirm generated folders are not tracked:
  - `dist/`
  - `node_modules/`
  - `.angular/`
- [ ] Confirm secrets are not tracked:
  - `.env`
  - `.env.*` (except `.env.example`)

## 2) Environment Readiness

- [ ] Verify `.env.example` exists and is current.
- [ ] Ensure local `.env` is configured for backend run.
- [ ] Verify MongoDB is running locally.

## 3) Script Verification

Run from `NEWPROJECT`:

```bash
npm run
```

Expected key scripts:

- `dev`
- `server`
- `dev:all`
- `build`
- `smoke:auth`
- `test:server`

## 4) Quality Gates

Run from `NEWPROJECT`:

```bash
npm run build
npm run smoke:auth
```

Optional (slower first run due to mongodb-memory-server binary download):

```bash
npm run test:server
```

## 5) Manual Product Sanity

- [ ] Signup works.
- [ ] Login works.
- [ ] Logout works.
- [ ] Create task works and new task is visible in New Task column.
- [ ] Drag/drop task between columns works.
- [ ] Add/delete custom column works.
- [ ] Light/dark mode toggle works and persists after refresh.
- [ ] Mobile viewport layout is usable.

## 6) Documentation Sanity

- [ ] `README.md` reflects current architecture and run commands.
- [ ] `AUTH_SECURITY.md` matches actual auth behavior.

## 7) Commit Grouping (Recommended)

Use grouped commits instead of one giant commit.

1. `feat: implement auth backend and frontend integration`
2. `feat: premium UI redesign and responsive improvements`
3. `feat: dark mode with persisted theme toggle`
4. `chore: startup scripts and dev workflow stabilization`
5. `docs: update README and release checklist`
6. `chore: cleanup outdated docs and unused code`

## 8) Pre-Push Final Check

```bash
git status
git add -A
git commit -m "<grouped message>"
git log --oneline -n 10
```

If everything is clean and validated, push to remote.
