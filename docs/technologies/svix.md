# Svix

## What is it?

**Svix** is the webhook infrastructure Clerk uses. Incoming webhooks include headers:

- `svix-id`
- `svix-timestamp`
- `svix-signature`

The `svix` npm package **verifies** the body against `CLERK_WEBHOOK_SECRET` so a stranger cannot POST fake `user.created` events and become `super_admin`.

## Why this project uses it

Clerk does not expect you to invent HMAC code. Wrong verification = security hole.

## How to install

Already `svix`. Secret is **not** the Clerk secret key; it is the **endpoint signing secret** from Clerk Dashboard → Webhooks.

## How to use — basic → this repo

```ts
const payload = await request.text(); // raw body
const webhook = new Webhook(secret);
event = webhook.verify(payload, {
  "svix-id": svixId,
  "svix-timestamp": svixTimestamp,
  "svix-signature": svixSignature,
});
```

**Must** use `request.text()`, not `request.json()` first — JSON parsing can change bytes and break the signature.

`src/proxy.ts` skips `auth.protect` for `/api` so Clerk’s servers are not redirected to `/sign-in`.

Localhost: Clerk cannot reach `localhost` without a tunnel. First-login sync still works via `syncCurrentClerkUser`.

## Advanced / real world

- Replay protection: Svix timestamp skew
- Idempotency: `svix-id` — upsert by `auth_user_id` is already idempotent enough
- Rotate secrets in Clerk and Vercel together

## How to fix it

| Problem | Fix |
|---|---|
| Invalid signature | Wrong secret; parsed JSON; ngrok URL mismatch |
| 501 | `CLERK_WEBHOOK_SECRET` unset |
| 400 missing headers | Not a real Clerk request |

See [clerk.md](./clerk.md).
