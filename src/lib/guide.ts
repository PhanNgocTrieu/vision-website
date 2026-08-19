export const PUBLIC_GUIDE_SECTIONS = [
  "welcome",
  "news",
  "signin",
  "languages",
] as const;

export const APP_GUIDE_SECTIONS = [
  "dashboard",
  "people",
  "org",
  "events",
  "resources",
  "tasks",
  "finance",
  "documents",
  "news",
  "discipleship",
  "missions",
  "reports",
  "audit",
  "settings",
] as const;

export type PublicGuideSection = (typeof PUBLIC_GUIDE_SECTIONS)[number];
export type AppGuideSection = (typeof APP_GUIDE_SECTIONS)[number];

export const isPublicGuideSection = (id: string): id is PublicGuideSection =>
  (PUBLIC_GUIDE_SECTIONS as readonly string[]).includes(id);

export const isAppGuideSection = (id: string): id is AppGuideSection =>
  (APP_GUIDE_SECTIONS as readonly string[]).includes(id);

export const helpHrefForNav = (labelKey: string): string => {
  if (labelKey === "dashboard") {
    return "/help";
  }
  if (isAppGuideSection(labelKey)) {
    return `/help#${labelKey}`;
  }
  return "/help";
};
