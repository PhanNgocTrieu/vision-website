# Class / type diagram

## What this diagram is

This codebase is **not** Java-style OOP (`class Person extends Human`). A **class diagram** here means: **main types and tables** and how they relate — the mental “classes” of the church domain.

TypeScript `type` / Drizzle `$inferSelect` play the role of classes. `ActionError` is an actual `class`.

---

## 1. Domain types (identity vs person)

```mermaid
classDiagram
  class Person {
    +uuid id
    +string givenName
    +string familyName
    +string classification
    +uuid currentStatusId
    +datetime deletedAt
  }

  class User {
    +uuid id
    +uuid personId
    +string authUserId
    +string email
    +string phone
  }

  class Role {
    +string code
    +string label
  }

  class Permission {
    +string code
    +string label
  }

  class UserRole {
    +uuid userId
    +uuid roleId
    +uuid orgUnitId
  }

  class OrgUnit {
    +string type
    +string name
    +uuid parentId
    +uuid leaderPersonId
  }

  class OrgMembership {
    +uuid personId
    +uuid orgUnitId
    +string orgRole
    +string status
    +date internshipEndsOn
  }

  User "0..1" --> "0..1" Person : personId
  User "1" --> "*" UserRole
  UserRole --> Role
  UserRole --> OrgUnit : optional scope
  Role "*" --> "*" Permission : role_permissions
  Person "*" --> "*" OrgUnit : org_memberships
  OrgUnit --> OrgUnit : parent
  OrgUnit --> Person : leader
```

### Explanation

- **Person** is the center. Classification is a field, not a subclass table (`Seeker` vs `Member` tables were rejected).
- **User** is login only. Cardinality 0..1 both ways: person without login; (rare) user not yet linked.
- **UserRole.orgUnitId** null = global. Non-null = dept_leader style scope.
- **OrgMembership.orgRole** (`leader`, `intern`) is **ministry** role, not website RBAC.

---

## 2. Runtime access “class”

```mermaid
classDiagram
  class AccessContext {
    +string clerkUserId
    +string userId
    +string ownPersonId
    +RoleGrant[] grants
  }

  class RoleGrant {
    +string roleCode
    +string[] permissionCodes
    +string orgUnitId
  }

  class ActionError {
    +string message
    +number status
  }

  AccessContext --> RoleGrant
  ActionError <|-- Error
```

### Explanation

`AccessContext` is built once per request (`session.ts`). Server Actions receive it from `requireAccess()` / `requirePermission()`.

`ActionError` messages are codes: `UNAUTHENTICATED` | `FORBIDDEN` | `NOT_FOUND` | `INVALID`. Map them to i18n in the UI.

`RoleGrant` is **not** a DB table. It is aggregated from three joins so `hasPermission` stays easy to test.

---

## 3. Operations types

```mermaid
classDiagram
  class Event {
    +string name
    +datetime startsAt
    +string status
  }
  class EventRegistration {
    +string status
  }
  class Resource {
    +string type
  }
  class Booking {
    +datetime startsAt
    +datetime endsAt
  }
  class Task {
    +string title
    +string status
  }
  class Transaction {
    +string direction
    +numeric amount
    +datetime deletedAt
  }

  Person --> EventRegistration
  Event --> EventRegistration
  Event --> Booking
  Resource --> Booking
  Person --> Task : assignees
  Person --> Transaction : donor
  User --> Transaction : recordedBy
```

### Explanation

- Registration status includes `attended` — attendance is a **count of rows**, not a number column on Event.
- Booking overlap is a **function** (`bookingsOverlap`), not a database exclusion constraint yet (app-level warning).
- Transaction: one row = one movement. No `Income` boolean plus `Expense` boolean.

---

## 4. Growth + files

```mermaid
classDiagram
  class Document {
    +string blobUrl
    +string visibility
  }
  class Announcement {
    +string locale
    +string[] channels
  }
  class DiscipleshipTrack
  class Enrollment {
    +uuid mentorPersonId
    +int progressPercent
  }
  class MissionCampaign
  class OutreachContact
  class AuditLog {
    +jsonb beforeJson
    +jsonb afterJson
  }

  Document --> OrgUnit
  Enrollment --> Person
  Enrollment --> DiscipleshipTrack
  OutreachContact --> Person
  AuditLog --> User : actor
```

---

## 5. Why this is not UML class inheritance

A beginner coming from Java might want `class Intern extends Person`. That would force extra tables and duplicate humans. Here **intern** is:

- `people.classification` possibly `intern`, **and/or**
- `org_memberships.status = intern` with `progress_percent`

Same human, extra facts.

Next: [data-model.md](./data-model.md) for ER-style table map, [function.md](./function.md) for functions as operations on these types.
