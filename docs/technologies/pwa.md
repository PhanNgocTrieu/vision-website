# PWA (Progressive Web App)

## What is it?

A **PWA** is a website that can be **installed** on a phone home screen (`display: standalone`), with a name, icons, and theme color. It is still the Next.js app — not the App Store.

This repo: `src/app/manifest.ts` (Next.js MetadataRoute.Manifest).

```ts
{
  name: "Hội Thánh Vision",
  short_name: "Vision",
  start_url: "/",
  display: "standalone",
  background_color: "#faf8f5",
  theme_color: "#1e3a5f",
  lang: "vi",
  icons: [{ src: "/icon.svg", ... }]
}
```

## Why this project uses it

Phase 5: phones in the sanctuary without waiting for Expo. FLOW APP asked for mobile; **PWA first**, native later.

## How to install

No extra npm package required for a basic manifest. Next serves `/manifest.webmanifest` from `manifest.ts`.

Add icons under `public/` (`icon.svg` referenced). HTTPS is required for install on real phones (Vercel provides it). `localhost` may show limited install UI.

## How to use — basic

Chrome/Edge: menu → Install app. iOS Safari: Share → Add to Home Screen.

## Intermediate (this repo)

- `start_url: "/"` uses default locale `vi`
- Theme colors match church tokens
- Offline: **not** fully implemented. Do not promise offline rosters until a cache strategy exists.

## Advanced / real world

- Service worker + Workbox for offline announcements (careful with **stale member lists** — privacy)
- Push notifications: different from PWA install; needs permission + a provider
- Expo (Phase 6) if camera / offline serving roster is required

## How to fix it

| Problem | Fix |
|---|---|
| No install prompt | HTTPS, valid manifest, icon |
| iOS looks like Safari | `display: standalone` + apple web app meta (can extend later) |
| Wrong language on open | `start_url` / locale cookie |

See [expo.md](./expo.md) for what PWA is **not**.
