# Vercel Blob

## What is it?

**Vercel Blob** is cloud **file storage** (photos, PDFs, sermon audio). You upload bytes; you get a **URL**. Postgres stores that URL on `documents.blob_url`, not the file itself.

Blob supports **public** and **private** access. This app:

- `visibility === "public"` → `access: "public"`
- `members` / `leaders` → `access: "private"`

```mermaid
flowchart LR
  Form[Upload form] --> Action[uploadDocument]
  Action --> Blob[(Vercel Blob)]
  Action --> Neon[(documents.blob_url)]
  Browser -->|public URL| Blob
```

## Why this project uses it

- Serverless has **no durable local disk**
- Putting PDFs in Postgres is slow and expensive
- Same Vercel account as the app

**Not used:** `public/uploads` on the server, S3 as the default (extra account), binaries in Neon.

## How to install

Package already: `@vercel/blob`.

1. Enable Blob in the Vercel project.
2. Set `BLOB_READ_WRITE_TOKEN` in `.env.local` (`vercel env pull`).
3. Restart `npm run dev`.

```bash
npm install @vercel/blob   # already in package.json
```

## How to use — basic

```ts
import { put } from "@vercel/blob";

const blob = await put(file.name, file, {
  access: "public",
  addRandomSuffix: true,
});
// blob.url
```

`addRandomSuffix` avoids overwriting `bulletin.pdf` every week.

## How to use — this repo (intermediate)

`uploadBlobFile` in `src/server/finance/export.ts` (shared helper):

```ts
export const uploadBlobFile = async (
  file: File,
  visibility: "public" | "members" | "leaders",
) => {
  const blob = await put(file.name, file, {
    access: visibility === "public" ? "public" : "private",
    addRandomSuffix: true,
  });
  return blob;
};
```

`uploadDocument` Server Action:

1. Zod-parse title, type, visibility
2. `requirePermission("documents.write")`
3. Read `File` from `FormData`
4. `put` to Blob
5. `insert(documents)` with `blobUrl`, mime, size, `uploadedBy`

Visibility for **who may see** the row is also enforced in app logic (`canViewDocument` in `domain.ts`): public / authenticated / leader. Private Blob URLs still need a proper download path when you lock down access further (signed URLs). Treat “private” as not world-readable; do not paste private URLs in a public newsletter.

## How to use — advanced / real world

- **Client uploads:** `@vercel/blob` can use client tokens so large files skip the Server Action body limit. This repo currently uploads **through** the Server Action — fine for forms; not for 500MB video. For sermons, add a client upload flow later.
- **Tokens:** `BLOB_READ_WRITE_TOKEN` is a secret. Never `NEXT_PUBLIC_` it.
- **Delete:** when a document row is removed, also delete the blob (not implemented as a hard requirement yet — avoid orphan files in a later cleanup).
- **Images:** member `photo_url` can also be a Blob URL.
- **Caching:** public blob URLs are CDN-friendly. Private are not for the public news page.

## Example in this project

Documents module Phase 4: library UI → `uploadDocument` → Neon metadata → public news only lists `visibility = public`.

## How to fix it

| Problem | Fix |
|---|---|
| `BLOB_READ_WRITE_TOKEN` missing | Enable Blob, pull env, restart |
| 413 / body too large | Smaller file or client upload |
| Public file not visible | `access: "public"` vs DB visibility mismatch |
| Members see leaders-only | Check `canViewDocument` + query filters |

Related: [vercel.md](./vercel.md).
