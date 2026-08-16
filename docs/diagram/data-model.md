# Data model diagram

## What this diagram is

An **ER-style** map of Postgres tables. The official rules and SQL live in [`.agents/database.md`](../../.agents/database.md). The **running** schema is [`src/db/schema.ts`](../../src/db/schema.ts).

`people` is the center. Other modules are not separate databases.

---

## 1. High-level map

```mermaid
flowchart TB
  subgraph identity [Identity]
    users
    roles
    permissions
    user_roles
    role_permissions
  end

  subgraph core [Core]
    people
    member_statuses
    member_status_history
    member_journey_entries
    households
    household_members
  end

  subgraph org [Organization]
    org_units
    org_memberships
  end

  subgraph ops [Operations]
    events
    event_registrations
    resources
    event_resource_bookings
    tasks
    task_assignees
    task_checklist_items
    documents
  end

  subgraph money [Finance]
    finance_accounts
    funds
    finance_categories
    transactions
  end

  subgraph growth [Growth]
    announcements
    notifications
    translations
    discipleship_tracks
    discipleship_sessions
    discipleship_enrollments
    mission_campaigns
    outreach_contacts
    outreach_activities
    audit_logs
  end

  users --> people
  user_roles --> users
  user_roles --> roles
  user_roles --> org_units
  role_permissions --> roles
  role_permissions --> permissions
  people --> member_statuses
  member_status_history --> people
  member_journey_entries --> people
  household_members --> people
  household_members --> households
  org_memberships --> people
  org_memberships --> org_units
  event_registrations --> people
  event_registrations --> events
  events --> org_units
  event_resource_bookings --> events
  event_resource_bookings --> resources
  task_assignees --> people
  task_assignees --> tasks
  transactions --> people
  transactions --> finance_accounts
  transactions --> funds
  documents --> org_units
  discipleship_enrollments --> people
  outreach_contacts --> people
  audit_logs --> users
```

---

## 2. Why `people` is the center (beginner story)

Old sketch: `Users` 1:1 `Member`, plus `PotentialMembers`. Problems:

- Children have no login → no home
- Seekers were a third kind of human
- `Depart` string duplicated the department table

**Fix:** one row per human. Login optional. Intern = membership status. Counts = `COUNT(*)`.

```mermaid
erDiagram
  PEOPLE ||--o| USERS : "optional login"
  PEOPLE ||--o{ ORG_MEMBERSHIPS : serves
  PEOPLE ||--o{ EVENT_REGISTRATIONS : attends
  PEOPLE ||--o{ TASK_ASSIGNEES : assigned
  PEOPLE ||--o{ TRANSACTIONS : "donor optional"
  PEOPLE ||--o{ MEMBER_JOURNEY_ENTRIES : timeline
  ORG_UNITS ||--o{ ORG_MEMBERSHIPS : roster
  EVENTS ||--o{ EVENT_REGISTRATIONS : register
```

---

## 3. Conventions (every table)

| Rule | How you see it |
|---|---|
| PK | `uuid` `defaultRandom()` |
| Time | `timestamptz` `created_at` / `updated_at` |
| Soft delete | `deleted_at` on people and transactions |
| Money | `numeric(14,2)`, currency default VND on accounts |
| Lookups stay thin | `member_statuses` has code+label, **not** the date the person entered that status |

---

## 4. Identity vs org (two role systems)

```mermaid
flowchart LR
  subgraph web [Website RBAC]
    roles["roles.code pastor"]
    ur[user_roles]
    perm[finance.write]
  end
  subgraph ministry [Ministry]
    om[org_memberships.org_role]
    intern[status intern]
  end
  users --> ur
  people --> om
```

Do not store `Role` as a string on `people`.

---

## 5. Finance fact

One `transactions` row:

- `direction` `in` or `out` (CHECK)
- `amount > 0`
- account, fund, category, `occurred_on`
- optional `donor_person_id`
- `recorded_by` user
- `deleted_at` for voiding

Reports **sum** live rows. They do not read a stored `CurMem`-style total.

---

## 6. Files

`documents.blob_url` + `visibility`. File bytes in Blob. Same pattern if you add sermon audio later.

---

## 7. How to change this diagram

1. Read `database.md`
2. **Ask** (`AGENTS.md`)
3. Edit `schema.ts`
4. `npm run db:push`
5. Update seed if lookups changed
6. Update this file

Do not add Mongo “just for news”. Announcements are a table.

Full column lists: `schema.ts` and `.agents/database.md`.
