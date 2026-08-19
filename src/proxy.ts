import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/people(.*)",
  "/org(.*)",
  "/events(.*)",
  "/resources(.*)",
  "/tasks(.*)",
  "/finance(.*)",
  "/documents(.*)",
  "/announcements(.*)",
  "/discipleship(.*)",
  "/missions(.*)",
  "/reports(.*)",
  "/audit(.*)",
  "/settings(.*)",
  "/help(.*)",
  "/:locale/dashboard(.*)",
  "/:locale/people(.*)",
  "/:locale/org(.*)",
  "/:locale/events(.*)",
  "/:locale/resources(.*)",
  "/:locale/tasks(.*)",
  "/:locale/finance(.*)",
  "/:locale/documents(.*)",
  "/:locale/announcements(.*)",
  "/:locale/discipleship(.*)",
  "/:locale/missions(.*)",
  "/:locale/reports(.*)",
  "/:locale/audit(.*)",
  "/:locale/settings(.*)",
  "/:locale/help(.*)",
]);

const handler = clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname.startsWith("/api")) {
    return;
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  return handleI18nRouting(req);
});

export default handler;
export const proxy = handler;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
