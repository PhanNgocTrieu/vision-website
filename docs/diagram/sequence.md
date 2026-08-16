# Sequence diagrams

## What a sequence diagram is

A **sequence diagram** is a timeline. Actors and systems are vertical **lifelines**. Arrows are messages **in order**. Use it when you are lost in files: “what happens **first**?”

---

## 1. Opening a protected page (`GET /people`)

```mermaid
sequenceDiagram
  actor U as Staff
  participant B as Browser
  participant Px as proxy.ts
  participant Clerk as Clerk
  participant Lay as app/layout.tsx
  participant Page as people/page.tsx
  participant Sess as getAccessContext
  participant Neon as Neon

  U->>B: Open /people
  B->>Px: GET /people Cookie
  Px->>Clerk: auth.protect()
  alt no session
    Clerk-->>B: Redirect /sign-in
  else session ok
    Px->>Px: next-intl routing
    Px->>Lay: render layouts
    Lay->>Sess: who is this user?
    Sess->>Clerk: auth() userId
    Sess->>Neon: upsert users if needed
    Sess->>Neon: join user_roles, permissions
    Neon-->>Sess: grants
    Sess-->>Lay: AccessContext
    Lay-->>Page: children + nav flags
    Page->>Neon: list people if people.read
    Neon-->>Page: rows
    Page-->>B: HTML table
  end
```

### Explanation

1. **Cookie** — Clerk session, not our JWT.
2. **protect()** — if this fails you never reach the page. That is why a missing key feels like a redirect loop.
3. **getAccessContext** is wrapped in React `cache()` — layout and page share one DB round-trip per request.
4. **Nav `show:`** uses `hasPermission`. The page **must** check again when querying (dept_leader scope).
5. If Neon is down, `session.ts` logs and returns `null` — empty shell, not a crash loop.

**Code:** `src/proxy.ts` → `src/app/[locale]/(app)/layout.tsx` → `src/server/session.ts` → `src/server/people/queries.ts`.

---

## 2. Sign-in and first user

```mermaid
sequenceDiagram
  actor U as Human
  participant B as Browser
  participant UI as /sign-in
  participant Clerk as Clerk
  participant WH as POST /api/webhooks/clerk
  participant Sync as upsertClerkUser
  participant Neon as Neon users / user_roles

  U->>UI: Email or phone
  UI->>Clerk: Credentials / OTP
  Clerk-->>B: Set session cookie
  Clerk->>WH: user.created Svix-signed
  Note over WH: May never arrive on localhost
  WH->>Sync: auth_user_id, email, phone
  Sync->>Neon: INSERT users
  Sync->>Neon: If user_roles empty, grant super_admin
  B->>B: Redirect /dashboard
  Note over B,Neon: First dashboard request also calls syncCurrentClerkUser
```

### Explanation

- **Two paths** (webhook and first page load) because localhost webhooks are hard.
- **Bootstrap super_admin** only when `user_roles` count is 0. The second staff member does **not** get it automatically.
- `person_id` stays `NULL` until someone links the login to a `people` row.

**Code:** `clerk-sync.ts`, `api/webhooks/clerk/route.ts`.

---

## 3. Staff creates a member (the standard write)

```mermaid
sequenceDiagram
  actor S as Staff
  participant Form as PersonForm client
  participant Zod as personFormSchema
  participant SA as createPerson
  participant Sess as requirePermission
  participant Neon as people + history

  S->>Form: Fill name, classification
  Form->>Zod: resolver on submit
  alt invalid
    Zod-->>Form: Field errors
  else valid
    Form->>SA: createPerson(values)
    SA->>Zod: safeParse again
    SA->>Sess: people.write
    alt forbidden
      Sess-->>Form: ActionError FORBIDDEN
    else allowed
      SA->>Neon: INSERT people
      opt status chosen
        SA->>Neon: INSERT member_status_history
      end
      SA->>SA: revalidatePath /people
      SA-->>Form: { id }
    end
  end
```

### Explanation

This is the **template** for events, tasks, finance. Differences: permission code and tables.

**Never** skip `safeParse` on the server. Client Zod is UX.

**Code:** `person-form.tsx` → `people/actions.ts` → `session.ts` → `schema.ts`.

---

## 4. Department leader vs global pastor (same action)

```mermaid
sequenceDiagram
  actor L as Dept leader
  participant SA as updatePerson
  participant RBAC as canAccessPerson
  participant Neon as org_memberships

  L->>SA: edit person X
  SA->>RBAC: people.write + targetPersonId
  RBAC->>Neon: org units of X
  alt X not in leader's org_unit_id grant
    RBAC-->>SA: false
    SA-->>L: FORBIDDEN
  else in scope or self-read
    SA->>Neon: UPDATE people
  end
```

### Explanation

`user_roles.org_unit_id` **scopes** a grant. `orgUnitId === null` is church-wide (pastor). Self-read is special-cased in `canAccessPerson`.

---

## 5. File upload (Phase 4)

```mermaid
sequenceDiagram
  actor L as Leader
  participant UI as documents form
  participant SA as uploadDocument
  participant Blob as Vercel Blob
  participant Neon as documents

  L->>UI: title + file + visibility
  UI->>SA: FormData
  SA->>SA: documents.write + Zod
  SA->>Blob: put file public or private
  Blob-->>SA: url
  SA->>Neon: INSERT blob_url, mime, size
  SA-->>UI: revalidate /documents
```

### Explanation

Bytes never enter Postgres. If Blob token is missing, this fails before insert. Visibility is **both** Blob access and `canViewDocument`.

---

## 6. Treasurer posts an offering

```mermaid
sequenceDiagram
  actor T as Treasurer
  participant Form as transaction form
  participant SA as create transaction action
  participant RBAC as finance.write
  participant Neon as transactions

  T->>Form: amount, direction in, fund, date
  Form->>SA: values
  SA->>RBAC: must have finance.write
  Note over RBAC: Member role must fail here
  SA->>Neon: INSERT amount numeric, direction
  SA->>SA: revalidate /finance
```

### Explanation

Direction is **one** field `in` | `out`, never two booleans. Soft-delete later sets `deleted_at`; reports skip those rows (`sumByDirection`).

---

## 7. Public visitor reads news

```mermaid
sequenceDiagram
  actor V as Visitor
  participant Px as proxy.ts
  participant Page as news/page.tsx
  participant Neon as announcements / documents

  V->>Px: GET /news  no cookie required
  Px->>Page: skip auth.protect
  Page->>Neon: public visibility only
  Neon-->>V: HTML
```

### Explanation

`proxy.ts` matcher still runs i18n, but `/news` is not in `isProtectedRoute`. Queries must filter `visibility = public` — do not rely on “they don’t know the URL”.

---

Next: [function.md](./function.md) (call graph) or [rbac.md](./rbac.md).
