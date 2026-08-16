# Upstash Redis (planned)

**Status:** supposed to use from Phase 4+ for **rate limiting** send endpoints. **Not wired** in `package.json` yet. Do not install until a human asks / notifications are actually sending.

## What is it?

**Redis** is an in-memory key-value store (very fast). **Upstash** is Redis as a serverless HTTP API — fits Vercel (no Redis VM to babysit).

Typical use here: “this user may send at most 10 SMS/Zalo messages per minute” so a bug cannot drain the church’s SMS credit.

```mermaid
flowchart LR
  Action[sendAnnouncement] --> Limit{Upstash incr key}
  Limit -->|under cap| Provider[Email/SMS/Zalo]
  Limit -->|over cap| Reject[429 / friendly error]
```

## Why this project would use it

- Marketplace on Vercel
- Rate-limit **side effects**, not church member rows (those stay in Neon)
- `database.md` optional cache/queue later

**Not used:** Redis on a cheap VPS, storing `people` in Redis.

## How to install (when the phase starts)

```bash
# ASK FIRST
npm install @upstash/redis @upstash/ratelimit
```

Vercel: `vercel integration add upstash` (or console), then:

```
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Pull env. Never `NEXT_PUBLIC_` the token.

## How to use — basic

```ts
import { Redis } from "@upstash/redis";
const redis = Redis.fromEnv();
await redis.set("hello", "world");
```

## Intermediate (intended pattern)

```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 m"),
});

const { success } = await ratelimit.limit(`news-send:${userId}`);
if (!success) throw new ActionError("INVALID", 429);
```

Apply on **send** Server Actions only. Do not rate-limit `people.read` unless you are under attack.

## Advanced / real world

- Queue notification ids in Redis, drain with a Vercel Cron
- Idempotency keys for webhooks
- Do not cache permission grants in Redis without a TTL — stale RBAC is a security bug. Neon is source of truth.

## How to fix it

| Problem | Fix |
|---|---|
| Unauthorized | REST token vs URL swapped |
| Limits not applying | Action path not calling Ratelimit |
| Local without Upstash | Skip limit in development **only if** you cannot send real SMS anyway |

Related: [sms-zalo.md](./sms-zalo.md), [resend.md](./resend.md).
