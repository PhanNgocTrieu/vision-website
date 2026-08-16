# Expo (Phase 6 — native mobile)

**Status:** **Deferred.** Do not start a native app until Phase 5 is used in real church life. Mobile today = responsive web + [PWA](./pwa.md).

## What is it?

**Expo** is the usual way to build **React Native** apps (iOS/Android) with JavaScript/TypeScript. It is a **second client**. It must use the **same Neon database** and the same permission rules.

It is not a new ChMS. It is a new **skin** + device APIs (camera, push).

```mermaid
flowchart TB
  subgraph now [Now]
    Web[Next.js PWA]
  end
  subgraph later [Phase 6]
    Expo[Expo app]
  end
  Web --> Actions[Same server layer]
  Expo -.-> Actions
  Actions --> Neon[(One Postgres)]
```

## Why this project would use it later

FLOW APP asked for Android/iOS. Expo shares TypeScript with the website. Alternatives: stay PWA-only, or Capacitor wrap (faster, weaker native UX).

**Not used now:** Flutter, a second schema, a native-only finance app on day one.

## How to install (when Phase 6 starts)

```bash
# typically a new app folder or monorepo package — ASK
npx create-expo-app
```

Auth: Clerk has Expo/React Native SDKs. Do not invent passwords.

Data: call the **same** Server Actions or a thin JSON facade. Do not give the phone `DATABASE_URL`.

## How to use — basic (mental model)

Member-critical flows first: login, events, tasks, news. **Not** full treasurer Excel on a phone v1.

## Intermediate / advanced

- Offline roster: cache with clear TTL; stale data can leak pastoral notes
- Camera for event photos → Blob
- Push: provider + `notifications` table
- App Store / Play review, certificates — ops cost

## How to fix it

If a native folder appears before Phase 5 is lived-in, stop. Read `.agents/implementation.md` Phase 6.

Same RBAC codes (`people.read`). UI hiding on mobile is still not security.
