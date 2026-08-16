# Vision Church — Database System Plan

Church Management System (ChMS) for **Hệ thống Quản lý Hành chính Hội Thánh**: one Web + Mobile platform for members, ministries, departments, finance, events, missions, discipleship, and leadership reports.

This file is the source of truth for the data model. It reviews the first ERD, states design rules, and defines the recommended Postgres schema.

Website design, technology choices, phase delivery, and the completion tracker live in [implementation.md](./implementation.md).  
System and component diagrams: [architecture.md](./architecture.md).

---

## 1. Goals the database must support

From the product brief and FLOW APP:

1. **Member management** — profiles, family, classification, status, participation history
2. **Ministry management** — mục vụ, leaders, serving teams
3. **Department / committee management** — ban ngành, groups, classes
4. **Financial management** — income, expenses, funds, accounts, offerings, reports
5. **Event management** — calendar, registration, rooms and vehicles
6. **Mission / evangelism** — campaigns, seekers, outreach activity
7. **Discipleship** — tracks, mentors, progress (môn đồ hóa)
8. **Reporting** — members, finance, events; Excel / PDF export
9. **Journey to member** — first visit through leaving (from `features.md`)
10. **i18n** — Vietnamese, English, Korean
11. **RBAC** — more than admin vs member
12. **Communication** — news, email, SMS, Zalo
13. **Documents** — forms, sermons, media (files in Blob, metadata in Postgres)

---

## 2. Recommended stack

| Need | Use |
|---|---|
| Relational data, joins, reports | **Neon Postgres** (Vercel Marketplace) |
| Sermons, forms, PDFs, photos | **Vercel Blob** (store URL on `documents`) |
| Login, sessions, MFA | **Clerk** (or Auth.js) — do not store raw passwords |
| Cache, rate limit, notification queue (later) | **Upstash Redis** (optional, phase 4+) |

Use **one Postgres database** with many tables. Do not split “Login Database”, “Member Database”, and “Finance Database” into separate databases.

Conventions:

- Primary keys: `uuid` (`gen_random_uuid()`)
- Timestamps: `timestamptz` (`created_at`, `updated_at`)
- Soft delete on people and finance: `deleted_at`
- Emails: `citext`
- Money: `numeric(14,2)`, currency default `VND`

---

## 3. Review of the first ERD

The first diagram covered the right core (login, members, departments, finance, tasks) but is not yet a church system. It is a first sketch of membership + ops.

### What was already good

- Split **login** (`Users`) from **person profile** (`Member`)
- Treated **role**, **status**, and **department** as lookup tables
- `MemJourney` matches “journey to member”
- Finance split into a header and line items

### Problems and fixes

#### 3.1 One person stored in two (or three) places

`Users` and `Member` joined 1:1 on `UserAccount` (a string). A member without a login (children, elderly, visitors) has no clean home. Seekers lived in a third table (`PotentialMembers`). Joining on a username is fragile.

**Fix:** one `people` table. Login is optional (`users.person_id`). Status is a field + history, not a separate people table.

#### 3.2 Duplicate data on `Member`

`Member` stored `Depart` and `Role` as strings **and** linked to `Department` / `Role`. A person can belong to many departments over time. A single `Depart` column cannot express that.

**Fix:** keep only foreign keys / join tables. No denormalized name columns.

#### 3.3 Status date on the wrong table

`MemStatus.StatusDate` sat on the lookup. “Active since 2024-03-01” is a fact about a person, not about the word “Active”.

**Fix:** thin lookup (`member_statuses`) plus `member_status_history`.

#### 3.4 `MemJourney` missing `MemberID`

The diagram did not store who the journey belongs to.

**Fix:** `member_journey_entries.person_id` (required), plus `entry_type`, `occurred_on`, optional `org_unit_id` / `event_id`.

#### 3.5 Potential members as a parallel person table

`PotentialMembers` (name, target department, intern duration, progress) is a **membership stage**, not a different kind of human.

**Fix:** `people.classification` (`seeker` | `believer` | `member` | `intern` | …) plus `org_memberships` with `status = intern` and `internship_ends_on`.

#### 3.6 Documents duplicated and misnamed

`Event` and `DocManagement` had the same columns. `Events` (plural) is the real calendar table.

**Fix:** merge files into `documents`. Store the file in Vercel Blob; store metadata + URL in Postgres.

#### 3.7 Finance model cannot produce correct reports

- `Income` and `Expensive` as two booleans (a row can be both or neither)
- `Expensive` is a typo for Expense
- `PersonInAction` typed as `DATE`
- No amount, currency, fund, bank account, or offering category

**Fix:** one `transactions` row = one money movement: `amount`, `direction` (`in` | `out`), `account_id`, `fund_id`, `category_id`, `occurred_on`, `recorded_by`.

#### 3.8 Tasks not tied to people

`TaskPIC` as a string cannot power “my tasks”, reminders, or service rosters (âm thanh, thờ phượng, hậu cần).

**Fix:** `task_assignees.person_id`.

#### 3.9 Orphan tables

`Events` and documents were not linked to people, departments, or ministries. You cannot answer who registered, which room, or which ban owns a file.

#### 3.10 Role too small

Role = `admin` & `member` is not enough. FLOW APP needs RBAC: pastor, treasurer, department leader, member, viewer — plus permissions (`finance.read`, `member.write`). App role ≠ ministry role (nhóm trưởng, thư ký).

#### 3.11 Eight product goals mostly missing

| Goal | First ERD |
|---|---|
| Member management | Partial |
| Ministry management | Name + headcount only |
| Department management | Partial, one department per member |
| Finance | Weak |
| Events | Orphan table |
| Mission / evangelism | Missing |
| Discipleship | Missing (`MemJourney` is not a track) |
| Reports | No facts to report on |

Also missing vs FLOW APP: family/household, room & vehicle booking, bank accounts, offerings, news/Zalo/SMS queue, audit log, i18n.

#### 3.12 Security

Do **not** store raw `Password` in `Users`. Use Clerk (or Auth.js) and store `auth_user_id` only.

---

## 4. Design rules

1. **`people` is the center.** Everyone (member, seeker, child, intern) is one row.
2. **Login is optional.** `users` ↔ `people` is 0..1.
3. **Many-to-many over time.** Departments, ministries, events, tasks use join tables with `started_on` / `ended_on`.
4. **Lookups stay thin.** Status names do not hold dates.
5. **Money is one transaction row** with an amount and a direction.
6. **Files are Blob + metadata.**
7. **UUIDs + `timestamptz` + soft delete** on people and finance.
8. **App roles ≠ org roles.** `user_roles` for the website; `org_memberships.org_role` for “nhóm trưởng”.
9. **Do not store counts** such as `CurMem`, `PotentialMem`, `NumParticipants`. Compute them with `COUNT(*)`.

---

## 5. High-level map

```mermaid
flowchart TB
  subgraph identity [Identity]
    users[users]
    user_roles[user_roles]
    roles[roles]
    permissions[permissions]
  end

  subgraph core [Core]
    people[people]
    households[households]
    status_hist[member_status_history]
    journey[member_journey_entries]
  end

  subgraph org [Organization]
    org_units[org_units]
    org_mem[org_memberships]
  end

  subgraph ops [Operations]
    events[events]
    event_reg[event_registrations]
    resources[resources]
    tasks[tasks]
    documents[documents]
  end

  subgraph money [Finance]
    accounts[finance_accounts]
    funds[funds]
    tx[transactions]
  end

  subgraph growth [Growth]
    tracks[discipleship_tracks]
    enroll[discipleship_enrollments]
    missions[mission_campaigns]
    contacts[outreach_contacts]
  end

  users --> people
  users --> user_roles --> roles
  people --> households
  people --> status_hist
  people --> journey
  people --> org_mem --> org_units
  people --> event_reg --> events
  events --> resources
  people --> tasks
  org_units --> documents
  tx --> accounts
  tx --> funds
  people --> enroll --> tracks
  contacts --> missions
  people --> contacts
```

---

## 6. Logical ERD

```mermaid
erDiagram
  users ||--o| people : "may be"
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : granted
  roles ||--o{ role_permissions : has
  permissions ||--o{ role_permissions : used_by

  households ||--o{ household_members : contains
  people ||--o{ household_members : belongs
  people ||--o{ member_status_history : history
  member_statuses ||--o{ member_status_history : named
  people ||--o{ member_journey_entries : timeline

  org_units ||--o{ org_units : parent
  org_units ||--o{ org_memberships : has
  people ||--o{ org_memberships : joins

  events ||--o{ event_registrations : has
  people ||--o{ event_registrations : registers
  events ||--o{ event_resource_bookings : books
  resources ||--o{ event_resource_bookings : reserved
  org_units ||--o{ events : owns

  org_units ||--o{ tasks : owns
  tasks ||--o{ task_assignees : assigned
  people ||--o{ task_assignees : does
  tasks ||--o{ task_checklist_items : checklist

  funds ||--o{ transactions : tracks
  finance_accounts ||--o{ transactions : posted
  finance_categories ||--o{ transactions : classifies
  people ||--o{ transactions : recorded_or_donor

  documents }o--o| org_units : owned_by
  documents }o--o| people : uploaded_by
  documents }o--o| events : attached

  discipleship_tracks ||--o{ discipleship_enrollments : has
  people ||--o{ discipleship_enrollments : enrolled
  people ||--o{ discipleship_enrollments : mentor

  mission_campaigns ||--o{ outreach_contacts : generates
  people ||--o{ outreach_contacts : seeker
  people ||--o{ outreach_activities : staff

  announcements }o--o| org_units : target
  notifications ||--o{ people : sent_to
  audit_logs }o--o| users : actor
```

---

## 7. Table catalog

Every table has `id uuid PK` and should have `created_at` / `updated_at` unless noted.

### A. Identity and access

#### `users`

Website login only. **No password column.**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| person_id | uuid FK unique, nullable | Link to `people` |
| auth_user_id | text unique | Clerk / Auth.js id |
| email | citext unique, nullable | |
| phone | text unique, nullable | Login by phone |
| is_active | boolean | |
| last_login_at | timestamptz | |

#### `roles`

Examples: `super_admin`, `pastor`, `treasurer`, `dept_leader`, `member`, `viewer`.

#### `permissions`

Examples: `people.read`, `people.write`, `finance.read`, `finance.write`, `events.manage`.

#### `role_permissions`

Join: `role_id`, `permission_id`.

#### `user_roles`

`user_id`, `role_id`, optional `org_unit_id` so a leader is admin **only** of one ban (e.g. Ban Thanh Niên).

App role ≠ org role. “Nhóm trưởng” lives on `org_memberships.org_role`.

---

### B. People (replaces Users + Member + PotentialMembers)

#### `people`

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| given_name | text | was MemName |
| family_name | text | was MemFamName |
| preferred_name | text | |
| birthday | date | |
| gender | text | optional |
| email | citext | |
| phone | text | |
| address | text | |
| preferred_locale | text | `vi` / `en` / `ko` |
| classification | text | `seeker` / `believer` / `member` / `intern` / `child` / `alumni` |
| current_status_id | uuid FK | `member_statuses` |
| photo_url | text | Blob URL |
| notes | text | private pastoral notes |
| deleted_at | timestamptz | soft delete |

#### `member_statuses`

Rows: `visitor`, `seeker`, `new_believer`, `member`, `inactive`, `transferred`, `deceased`. **No date on this table.**

#### `member_status_history`

`person_id`, `status_id`, `started_on`, `ended_on`, `changed_by`, `reason`.

#### `member_journey_entries`

Replaces `MemJourney`, completed.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| person_id | uuid FK | required |
| occurred_on | date | |
| entry_type | text | `first_visit`, `baptism`, `membership`, `dept_join`, `dept_leave`, `event`, `discipleship`, `mission`, `note` |
| title | text | |
| body | text | |
| org_unit_id | uuid FK nullable | |
| event_id | uuid FK nullable | |

#### `households` + `household_members`

Family info from FLOW APP. `household_members.relationship`: `head`, `spouse`, `child`, `other`.

---

### C. Organization (departments + ministries + groups + classes)

#### `org_units`

One typed table. Avoid three near-duplicate tables.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| parent_id | uuid FK nullable | hierarchy |
| type | text | `department` / `ministry` / `group` / `class` / `mission_team` |
| name | text | |
| slug | text unique | |
| leader_person_id | uuid FK nullable | |
| meeting_schedule | text | |
| location | text | |
| capacity | int nullable | replaces MaxMem |
| is_active | boolean | |

**Do not store `CurMem` / `PotentialMem`.** Count live memberships:

```sql
SELECT org_unit_id, COUNT(*)
FROM org_memberships
WHERE ended_on IS NULL AND status = 'active'
GROUP BY org_unit_id;
```

#### `org_memberships`

Replaces `Member.Depart` and `PotentialMembers`.

| Column | Type | Notes |
|---|---|---|
| person_id | uuid FK | |
| org_unit_id | uuid FK | |
| org_role | text | `leader`, `member`, `intern`, `assistant` |
| status | text | `active`, `intern`, `paused`, `ended` |
| started_on | date | |
| ended_on | date nullable | |
| internship_ends_on | date nullable | was InternDuration |
| progress_percent | int nullable | intern progress 0–100 |

Unique: `(person_id, org_unit_id, started_on)`.

---

### D. Events and resources

#### `events`

| Column | Type | Notes |
|---|---|---|
| org_unit_id | uuid FK nullable | owning ban / ministry |
| name, description | text | |
| starts_at, ends_at | timestamptz | |
| location | text | |
| expected_count | int | |
| status | text | `draft`, `published`, `cancelled`, `done` |

#### `event_registrations`

`event_id`, `person_id`, `status` (`registered`, `waitlist`, `attended`, `no_show`), `registered_at`.

`NumParticipants` = count of `attended`. Do not store it as the source of truth.

#### `resources` + `event_resource_bookings`

Rooms, vehicles, equipment. Booking has `starts_at`, `ends_at`. Enforce no overlap in the application (and later a exclusion constraint if needed).

---

### E. Tasks and serving

#### `tasks`

`org_unit_id`, `title`, `description`, `due_on`, `progress_percent`, `status`, `created_by`.

#### `task_assignees`

`task_id`, `person_id`, `is_primary` (replaces TaskPIC string).

#### `task_checklist_items`

`task_id`, `label`, `is_done`, `sort_order` (replaces `TaskChecklist` as a single int).

Service areas (âm thanh, thờ phượng, hậu cần) are `org_units` of type `ministry` or `department`.

---

### F. Finance

#### `finance_accounts`

Cash, bank, MoMo, etc. `name`, `type`, `currency` default `VND`.

#### `funds`

General fund, building, missions, relief.

#### `finance_categories`

`direction` = `in` | `out`, `name` (tithe, offering, rent, salary, …).

#### `transactions`

Replaces `FinancialManagement` + `FinanDetails`.

| Column | Type | Notes |
|---|---|---|
| account_id | uuid FK | |
| fund_id | uuid FK | |
| category_id | uuid FK | |
| direction | text | `in` or `out` — never both |
| amount | numeric(14,2) | required |
| occurred_on | date | |
| description | text | |
| donor_person_id | uuid FK nullable | offerings |
| recorded_by | uuid FK | |
| method | text | `cash`, `bank`, `online` |
| reference | text | receipt / transfer id |
| deleted_at | timestamptz | |

No `Income` + `Expense` booleans. Reports `SUM` by `direction`, `fund`, and month.

---

### G. Documents and communication

#### `documents`

Merge `Event` (docs) and `DocManagement`.

| Column | Type | Notes |
|---|---|---|
| title, doc_type | text | form, sermon, minutes, media |
| blob_url | text | Vercel Blob |
| mime_type, byte_size | | |
| org_unit_id, event_id | uuid nullable | |
| uploaded_by | uuid FK | |
| published_at | timestamptz | |
| visibility | text | `public`, `members`, `leaders` |

#### `announcements`

News / notices: `title`, `body`, `locale`, `channels[]` (`web`, `email`, `sms`, `zalo`), `org_unit_id`, `published_at`.

#### `notifications`

Queue: `person_id`, `channel`, `payload`, `status` (`pending`, `sent`, `failed`), `scheduled_at`.

#### `translations`

For UI/CMS strings and event titles: `entity_type`, `entity_id`, `locale`, `field`, `value`. Member names stay as entered. `people.preferred_locale` drives which announcement they receive.

---

### H. Discipleship (môn đồ hóa)

#### `discipleship_tracks` + `discipleship_sessions`

A track (e.g. Alpha, Membership 101) and its sessions.

#### `discipleship_enrollments`

`person_id`, `track_id`, `mentor_person_id`, `status`, `started_on`, `completed_on`, `progress_percent`.

This is the growth path. `member_journey_entries` can still log baptism / membership as timeline events.

---

### I. Mission / evangelism (truyền giáo)

#### `mission_campaigns`

Name, dates, location, `org_unit_id`, goal.

#### `outreach_contacts`

A seeker may already be in `people` (`classification = seeker`) or only a lead: `person_id` nullable, `display_name`, `phone`, `source`, `status`.

#### `outreach_activities`

Visit, call, Zalo, literature — `campaign_id`, `person_id` (staff), `contact_id`, `occurred_on`, `notes`.

---

### J. Admin and reports

#### `audit_logs`

`actor_user_id`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`. Required for a church admin system.

#### Report views (not tables)

- Members by classification / status / department
- Attendance by event
- Income / expense by month and fund
- Interns approaching `internship_ends_on`
- Overdue tasks
- Discipleship completion

Export Excel/PDF in the application. The database only stores facts.

---

## 8. Mapping from the first ERD

| First ERD table | Recommended |
|---|---|
| Users | `users` (no password; Clerk id) |
| Member | `people` |
| Role | `roles` + `org_memberships.org_role` |
| MemStatus | `member_statuses` + `member_status_history` |
| MemJourney | `member_journey_entries` (+ `person_id`) |
| Department | `org_units` where `type = department` |
| PotentialMembers | `people` + `org_memberships.status = intern` |
| Ministries | `org_units` where `type = ministry` |
| Tasks | `tasks` + `task_assignees` + `task_checklist_items` |
| FinancialManagement / FinanDetails | `funds` + `finance_accounts` + `transactions` |
| Event + DocManagement | `documents` |
| Events | `events` + `event_registrations` |

---

## 9. What to build first

Do not implement all eight modules at once.

| Phase | Tables | Unlocks |
|---|---|---|
| **1 – Foundation** | users, roles, permissions, role_permissions, user_roles, people, member_statuses, member_status_history, member_journey_entries, households, household_members, org_units, org_memberships | Login, member CRUD, journey, departments, interns |
| **2 – Calendar & serving** | events, event_registrations, resources, event_resource_bookings, tasks, task_assignees, task_checklist_items | Events, rooms, service teams |
| **3 – Finance** | finance_accounts, funds, finance_categories, transactions | Offerings, expenses, monthly report |
| **4 – Files & comms** | documents, announcements, notifications, translations | Tài liệu, tin tức, VI/EN/KO |
| **5 – Growth** | discipleship_tracks, discipleship_sessions, discipleship_enrollments, mission_campaigns, outreach_contacts, outreach_activities, audit_logs | Môn đồ hóa, truyền giáo, lãnh đạo |

Phase 1 replaces the first ERD and matches `features.md` (login, admin/user, journey, potential members).

---

## 10. Phase 1 SQL (PostgreSQL / Neon)

```sql
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE member_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  label text NOT NULL
);

CREATE TABLE people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  given_name text NOT NULL,
  family_name text NOT NULL,
  preferred_name text,
  birthday date,
  gender text,
  email citext,
  phone text,
  address text,
  preferred_locale text NOT NULL DEFAULT 'vi',
  classification text NOT NULL DEFAULT 'seeker'
    CHECK (classification IN ('seeker','believer','member','intern','child','alumni')),
  current_status_id uuid REFERENCES member_statuses(id),
  photo_url text,
  notes text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid UNIQUE REFERENCES people(id),
  auth_user_id text UNIQUE NOT NULL,
  email citext UNIQUE,
  phone text UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  label text NOT NULL
);

CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  label text NOT NULL
);

CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE org_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES org_units(id),
  type text NOT NULL
    CHECK (type IN ('department','ministry','group','class','mission_team')),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  leader_person_id uuid REFERENCES people(id),
  meeting_schedule text,
  location text,
  capacity int,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  org_unit_id uuid REFERENCES org_units(id),
  UNIQUE (user_id, role_id, org_unit_id)
);

CREATE TABLE org_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people(id),
  org_unit_id uuid NOT NULL REFERENCES org_units(id),
  org_role text NOT NULL DEFAULT 'member',
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','intern','paused','ended')),
  started_on date NOT NULL,
  ended_on date,
  internship_ends_on date,
  progress_percent int CHECK (progress_percent BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (person_id, org_unit_id, started_on)
);

CREATE TABLE households (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE household_members (
  household_id uuid NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  person_id uuid NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  relationship text NOT NULL
    CHECK (relationship IN ('head','spouse','child','other')),
  PRIMARY KEY (household_id, person_id)
);

CREATE TABLE member_journey_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people(id),
  occurred_on date NOT NULL,
  entry_type text NOT NULL,
  title text NOT NULL,
  body text,
  org_unit_id uuid REFERENCES org_units(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE member_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people(id),
  status_id uuid NOT NULL REFERENCES member_statuses(id),
  started_on date NOT NULL,
  ended_on date,
  changed_by uuid REFERENCES users(id),
  reason text
);

INSERT INTO member_statuses (code, label) VALUES
  ('visitor', 'Visitor'),
  ('seeker', 'Seeker'),
  ('new_believer', 'New believer'),
  ('member', 'Member'),
  ('inactive', 'Inactive'),
  ('transferred', 'Transferred'),
  ('deceased', 'Deceased');

INSERT INTO roles (code, label) VALUES
  ('super_admin', 'Super admin'),
  ('pastor', 'Pastor'),
  ('treasurer', 'Treasurer'),
  ('dept_leader', 'Department leader'),
  ('member', 'Member'),
  ('viewer', 'Viewer');
```

---

## 11. Phase 2–5 SQL (add when that phase starts)

```sql
-- Phase 2: calendar and serving
CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_unit_id uuid REFERENCES org_units(id),
  name text NOT NULL,
  description text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  location text,
  expected_count int,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','published','cancelled','done')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  person_id uuid NOT NULL REFERENCES people(id),
  status text NOT NULL DEFAULT 'registered'
    CHECK (status IN ('registered','waitlist','attended','no_show')),
  registered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, person_id)
);

CREATE TABLE resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('room','vehicle','equipment')),
  capacity int,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE event_resource_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES resources(id),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_unit_id uuid REFERENCES org_units(id),
  title text NOT NULL,
  description text,
  due_on date,
  progress_percent int NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','in_progress','done','cancelled')),
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE task_assignees (
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  person_id uuid NOT NULL REFERENCES people(id),
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (task_id, person_id)
);

CREATE TABLE task_checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  label text NOT NULL,
  is_done boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0
);

-- Phase 3: finance
CREATE TABLE finance_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('cash','bank','ewallet','other')),
  currency text NOT NULL DEFAULT 'VND',
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE funds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE finance_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('in','out'))
);

CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES finance_accounts(id),
  fund_id uuid NOT NULL REFERENCES funds(id),
  category_id uuid NOT NULL REFERENCES finance_categories(id),
  direction text NOT NULL CHECK (direction IN ('in','out')),
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  occurred_on date NOT NULL,
  description text,
  donor_person_id uuid REFERENCES people(id),
  recorded_by uuid REFERENCES users(id),
  method text CHECK (method IN ('cash','bank','online')),
  reference text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 4: files and communication
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  doc_type text NOT NULL,
  blob_url text NOT NULL,
  mime_type text,
  byte_size bigint,
  org_unit_id uuid REFERENCES org_units(id),
  event_id uuid REFERENCES events(id),
  uploaded_by uuid REFERENCES users(id),
  published_at timestamptz,
  visibility text NOT NULL DEFAULT 'members'
    CHECK (visibility IN ('public','members','leaders')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  locale text NOT NULL DEFAULT 'vi',
  channels text[] NOT NULL DEFAULT ARRAY['web'],
  org_unit_id uuid REFERENCES org_units(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people(id),
  channel text NOT NULL CHECK (channel IN ('email','sms','zalo','web')),
  payload jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','sent','failed')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  locale text NOT NULL CHECK (locale IN ('vi','en','ko')),
  field text NOT NULL,
  value text NOT NULL,
  UNIQUE (entity_type, entity_id, locale, field)
);

-- Phase 5: growth and audit
CREATE TABLE discipleship_tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE discipleship_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id uuid NOT NULL REFERENCES discipleship_tracks(id) ON DELETE CASCADE,
  title text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE discipleship_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid NOT NULL REFERENCES people(id),
  track_id uuid NOT NULL REFERENCES discipleship_tracks(id),
  mentor_person_id uuid REFERENCES people(id),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','paused','completed','dropped')),
  started_on date NOT NULL,
  completed_on date,
  progress_percent int NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  UNIQUE (person_id, track_id, started_on)
);

CREATE TABLE mission_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_unit_id uuid REFERENCES org_units(id),
  name text NOT NULL,
  location text,
  starts_on date,
  ends_on date,
  goal text
);

CREATE TABLE outreach_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES mission_campaigns(id),
  person_id uuid REFERENCES people(id),
  display_name text NOT NULL,
  phone text,
  source text,
  status text NOT NULL DEFAULT 'new'
);

CREATE TABLE outreach_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES mission_campaigns(id),
  contact_id uuid REFERENCES outreach_contacts(id),
  person_id uuid REFERENCES people(id),
  occurred_on date NOT NULL,
  activity_type text NOT NULL,
  notes text
);

CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES users(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

---

## 12. Bottom line

Keep one Postgres schema centered on `people`. Turn departments and ministries into `org_units` + `org_memberships`. Replace potential-member and finance boolean fields with status history and real transactions. Add events, files, discipleship, and missions as later phases — not as disconnected boxes.

When implementing schema in `src/db/`, ask first (see `AGENTS.md`).
