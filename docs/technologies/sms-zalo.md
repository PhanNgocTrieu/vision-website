# SMS and Zalo (planned)

**Status:** schema supports `notifications.channel` of `sms` and `zalo`. **Provider not chosen.** Phase 4 deferred SMS/Zalo. Do not add an SDK until a human picks a vendor.

## What is it?

**SMS** = text messages to `people.phone`.  
**Zalo** = popular messenger in Vietnam; would use an official OA / Business API, not a personal chat scrape.

Both are **outbound announcement channels**, not a replacement for Neon data.

## Why this project might use it

FLOW APP listed communication. Many members read Zalo more than email. Cost and legal rules matter (consent, especially seekers).

## How to install

Unknown until provider decision (Twilio, a VN SMS gateway, Zalo OA). Steps will be: ask → npm package → env secrets → Upstash rate limit → write to `notifications`.

## How to use — basic (conceptual)

```ts
// Pseudocode — not in the repo
await smsProvider.send(phone, text);
await db.insert(notifications).values({
  personId, channel: "sms", status: "sent", sentAt: new Date(), payload: { text },
});
```

Never log full message bodies with phones in public logs.

## Intermediate / advanced

- Rate limit per org and per day (cost)
- Quiet hours
- Template approval (Zalo)
- Do not send finance details over SMS
- Web remains the first channel (`channels` default `web` on announcements)

## How to fix it

Until a provider exists, use **in-app announcements** + optional email. If a package appears without docs, stop and read this file + `implementation.md` Phase 4.

Related: [upstash-redis.md](./upstash-redis.md).
