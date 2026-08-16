# Agent Context & System Instructions

Load [`.agents/SKILLS.md`](.agents/SKILLS.md) at the start of every session (skill router, locked stack, current phase).

## 1. Commands
Always use these exact executable commands for the project:
- Build: `npm run build`
- Test: `npm test` or `pytest -v`
- Lint/Format: `npm run lint -- --fix`

## 2. Three-Tier Boundaries
Follow these operational boundaries strictly:
### Always Do
- Run `npm test` after modifying any file.
- Keep components under 150 lines of code.
- Write unit tests for every new function.

### Ask First
- Installing new third-party npm dependencies.
- Modifying database schemas in `src/db/`.

### Never Do
- Never force-push or commit directly to the `main` branch.
- Never bypass TypeScript compiler errors with `// @ts-ignore`.
- Never expose API keys or hardcoded secrets.

## 3. Project Structure
- `src/components/`: Pure visual UI components.
- `src/hooks/`: Custom React state hooks.
- `src/server/`: Backend API routes and database queries.
- `tests/`: Unit and integration test suites matching source layout.

## 4. Code Style & Examples
Write modern TypeScript matching this specific paradigm. Avoid legacy syntax.

```typescript
// GOOD: Use explicit types, functional patterns, and named exports
export const calculateTotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};
```

## 5. Git & Workflow Rules
- Branch naming: `feature/feature-name` or `bugfix/issue-name`.
- Commit format: Follow Conventional Commits (e.g., `feat(ui): add navbar button`).
