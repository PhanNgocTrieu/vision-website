# Function diagram (call graph)

## What this diagram is

A **function diagram** shows **which function calls which**. It is the map you want when debugging “where did FORBIDDEN come from?”

Names below match real exports.

---

## 1. Request entry → access

```mermaid
flowchart TB
  proxy["proxy.ts clerkMiddleware"]
  protect["auth.protect"]
  i18n["handleI18nRouting"]
  layout["AppLayout"]
  gac["getAccessContext = cache(loadAccessContext)"]
  auth["auth() Clerk"]
  sync["syncCurrentClerkUser"]
  upsert["upsertClerkUser"]
  grant["grantBootstrapSuperAdmin"]
  getDb["getDb"]
  group["groupGrants"]

  proxy --> protect
  proxy --> i18n
  layout --> gac
  gac --> auth
  gac --> sync
  sync --> upsert
  upsert --> grant
  gac --> getDb
  gac --> group
```

### Explanation

- `getAccessContext` is the **hub**. Pages and actions should not re-join roles themselves.
- `cache(...)` means: same request, same result. Do not wrap it in your own global variable that leaks users.
- `grantBootstrapSuperAdmin` runs only on **insert** of the first user when role table is empty.

---

## 2. Permission functions (pure)

```mermaid
flowchart TB
  hp["hasPermission(grants, code, orgUnitId?)"]
  hg["hasGlobalPermission"]
  sc["scopedOrgUnitIdsFor"]
  cap["canAccessPerson"]
  coll["collectPermissionCodes"]

  hp --> hg
  hp --> sc
  cap --> hg
  cap --> sc
```

### Explanation

These have **no** `getDb`. That is why `tests/server/rbac.test.ts` is easy.

Rules encoded:

| Function | In one sentence |
|---|---|
| `hasGlobalPermission` | Any grant with `orgUnitId === null` listing the code |
| `scopedOrgUnitIdsFor` | Department ids where the code applies |
| `hasPermission` | Global OR (if org given) scoped contains it OR (if org omitted) any grant with the code |
| `canAccessPerson` | Self + `people.read`, or global write/read, or overlap of scoped units with the person’s memberships |

`requirePermission` in `session.ts` is the **impure** wrapper: load context, then `hasPermission`, else `throw ActionError("FORBIDDEN")`.

---

## 3. Create person call graph

```mermaid
flowchart TB
  ui["PersonForm.handleSubmit"]
  create["createPerson"]
  parse["personFormSchema.safeParse"]
  req["requirePermission('people.write')"]
  insP["db.insert(people)"]
  insH["db.insert(memberStatusHistory)"]
  rev["revalidatePath"]

  ui --> create
  create --> parse
  create --> req
  req --> gac2["getAccessContext"]
  create --> insP
  create --> insH
  create --> rev
```

### Explanation

`updatePerson` adds `assertCanAccessPerson` (query memberships + `canAccessPerson`) because edit is scoped; create currently requires global-ish `people.write` via `requirePermission` without org — leaders creating people may need product rules later.

---

## 4. Domain helpers (pure, tested)

```mermaid
flowchart LR
  subgraph calendar
    monthGrid
  end
  subgraph events
    bookingsOverlap
    attendanceCount
  end
  subgraph money
    sumByDirection
    formatVnd
  end
  subgraph docs
    canViewDocument
  end
  subgraph tasks
    isOverdueTask
  end
```

### Explanation

| Function | Used for |
|---|---|
| `monthGrid` | Calendar UI weeks |
| `bookingsOverlap` | Room/vehicle conflict |
| `attendanceCount` | Dashboard / event stats |
| `sumByDirection` | Finance totals; skips `deletedAt` |
| `formatVnd` | `1.000.000 ₫` |
| `canViewDocument` | public / members / leaders |
| `isOverdueTask` | Task lists |
| `isLeaderRole` | Leader-only document visibility helper |

Add tests when you add a function here (`AGENTS.md`).

---

## 5. Data access layer pattern (every module)

```mermaid
flowchart TB
  Page --> listFn["listX(context, filters)"]
  Page --> Action
  Action --> requirePermission
  Action --> insertFn["db.insert"]
  listFn --> getDb
  insertFn --> getDb
  listFn --> hasPermission
```

Concrete examples:

| Module | Query export (typical) | Action export (typical) |
|---|---|---|
| people | list/get in `people/queries.ts` | `createPerson`, `updatePerson` |
| org | `org/queries.ts` | `org/actions.ts` |
| events | `events/queries.ts` | `events/actions.ts` |
| finance | `listTransactions` | create/soft-delete |
| documents | list + visibility | `uploadDocument` |
| reports | aggregations | `build*Workbook` |

---

## 6. DB client internals

```mermaid
flowchart TB
  getDb --> env["process.env.DATABASE_URL"]
  getDb --> toNeon["toNeonHttpUrl"]
  getDb --> createDb["drizzle(neon(url))"]
  withDbRetry --> isRetry["isRetryableDbError"]
  queries --> withDbRetry
  session --> withDbRetry
```

### Explanation

`toNeonHttpUrl` deletes `channel_binding` (HTTP driver). `withDbRetry` exponential backoff on network errors only — **not** on CHECK failures (those must fail immediately).

---

## 7. i18n functions

```mermaid
flowchart LR
  defineRouting --> localizedPath
  createNavigation --> Link
  getRequestConfig --> importJSON["import messages/locale.json"]
  getTranslations --> t
  useTranslations --> t
```

---

When you add a feature, **draw this graph first** (even on paper): UI → validate → requirePermission → db → revalidate. If you skip a box, you probably have a bug.

Next: [request-lifecycle.md](./request-lifecycle.md) for one HTTP request in more layers.
