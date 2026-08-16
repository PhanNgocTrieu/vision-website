# RBAC diagram (roles and permissions)

## What this diagram is

**RBAC** = Role-Based Access Control. Clerk answers “who logged in?”. Neon answers “what may they do?”

UI hiding is **not** security. Server Actions call `requirePermission("finance.write")`.

---

## 1. Data joins

```mermaid
flowchart LR
  Clerk[Clerk user id]
  Users[users.auth_user_id]
  UR[user_roles]
  Roles[roles]
  RP[role_permissions]
  Perms[permissions]

  Clerk --> Users
  Users --> UR
  UR --> Roles
  UR -->|optional| Org[org_units]
  Roles --> RP
  RP --> Perms
```

`session.ts` turns those rows into `RoleGrant[]`:

```ts
{ roleCode, orgUnitId, permissionCodes: string[] }
```

---

## 2. Decision tree for one action

```mermaid
flowchart TD
  Start[Server Action] --> Auth{Clerk session?}
  Auth -->|no| U[throw UNAUTHENTICATED 401]
  Auth -->|yes| Load[Load grants]
  Load --> Global{hasGlobalPermission code?}
  Global -->|yes| OK[Continue query/insert]
  Global -->|no| OrgQ{Action has orgUnitId?}
  OrgQ -->|yes| Scope{org in scopedOrgUnitIdsFor?}
  OrgQ -->|no| Any{any grant has code?}
  Scope -->|yes| OK
  Scope -->|no| F[throw FORBIDDEN 403]
  Any -->|yes| OK
  Any -->|no| F
```

### Extra: people records

`canAccessPerson`:

1. If target is **me** and permission is `people.read` → allow
2. Else global `people.read` / `people.write`
3. Else overlap between scoped org units and the person’s `org_memberships`

A member without `people.read` can still see **their** profile when `ownPersonId` is set.

---

## 3. Seeded roles (from `seed.ts`)

Typical mapping (see seed for the exact permission list):

| Role code | Intended home | Typical powers |
|---|---|---|
| `super_admin` | Admin dashboard | All modules |
| `pastor` | Admin dashboard | Broad read/write, audit, reports |
| `treasurer` | `/finance` | `finance.read` / `finance.write` |
| `dept_leader` | Department | People/org/events/tasks **scoped** to `org_unit_id` |
| `member` | Dashboard | Own profile, events, assigned tasks, news |
| `viewer` | Dashboard | Read-only slice |

**Never** check `if (role === "treasurer")` in new code. Check **`finance.write`**. Then a pastor can also have that permission without a second `if`.

---

## 4. Permission codes (examples)

```
people.read   people.write
org.read      org.write
events.read   events.write
resources.read
tasks.read    tasks.write
finance.read  finance.write
documents.read documents.write
news.read     news.write
discipleship.read
missions.read
reports.read
audit.read
```

Exact set: `src/db/seed.ts` `permissionRows`.

---

## 5. Layout vs action (defense in depth)

```mermaid
flowchart TB
  Nav[App layout hide finance link]
  Page[finance/page.tsx]
  Action[createTransaction]

  Nav -->|UX only| User
  Page -->|should require finance.read| Query
  Action -->|must require finance.write| Insert
```

A skilled user can POST the Server Action without clicking the nav. The action still fails with `FORBIDDEN`.

---

## 6. First user bootstrap

```mermaid
sequenceDiagram
  participant Sync as upsertClerkUser
  participant UR as user_roles
  Sync->>UR: count rows
  alt count is 0
    Sync->>UR: insert super_admin for this user
  else already has roles in the church
    Note over Sync: do nothing
  end
```

If you seed **and** already created users in the wrong order, you may have users with **zero** grants. Fix in SQL, not by commenting out `requirePermission`.

---

## 7. Tests you should understand

`tests/server/rbac.test.ts` is the executable version of this diagram. When you change `hasPermission`, **run those tests**. A green test is how you know a dept_leader cannot read another department’s pastoral notes.

Code: `src/server/rbac.ts`, `src/server/session.ts`.
