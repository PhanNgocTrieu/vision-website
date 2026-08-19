export const ROLE_CODES = [
  "super_admin",
  "pastor",
  "treasurer",
  "dept_leader",
  "member",
  "viewer",
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export type AccessTier = "view" | "edit" | "manage";

export type AccessLevel = "none" | "view" | "edit" | "manage";

export const ROLE_ROWS = [
  ["super_admin", "Super admin"],
  ["pastor", "Pastor"],
  ["treasurer", "Treasurer"],
  ["dept_leader", "Department leader"],
  ["member", "Member"],
  ["viewer", "Viewer"],
] as const;

export const PERMISSION_ROWS = [
  ["people.read", "Read people"],
  ["people.write", "Write people"],
  ["org.read", "Read organization"],
  ["org.write", "Write organization"],
  ["events.read", "Read events"],
  ["events.write", "Write events"],
  ["resources.read", "Read resources"],
  ["resources.write", "Write resources"],
  ["tasks.read", "Read tasks"],
  ["tasks.write", "Write tasks"],
  ["finance.read", "Read finance"],
  ["finance.write", "Write finance"],
  ["documents.read", "Read documents"],
  ["documents.write", "Write documents"],
  ["news.read", "Read news"],
  ["news.write", "Write news"],
  ["discipleship.read", "Read discipleship"],
  ["discipleship.write", "Write discipleship"],
  ["missions.read", "Read missions"],
  ["missions.write", "Write missions"],
  ["reports.read", "Read reports"],
  ["audit.read", "Read audit log"],
  ["settings.read", "Read access policy"],
  ["settings.write", "Assign roles"],
] as const;

export const POLICY_MODULES = [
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

export type PolicyModule = (typeof POLICY_MODULES)[number];

export const ROLE_TIER: Record<RoleCode, AccessTier> = {
  super_admin: "manage",
  pastor: "manage",
  treasurer: "edit",
  dept_leader: "edit",
  member: "view",
  viewer: "view",
};

const allPermissionCodes = PERMISSION_ROWS.map(([code]) => code);

const leaderOps = [
  "people.read",
  "people.write",
  "org.read",
  "org.write",
  "events.read",
  "events.write",
  "resources.read",
  "resources.write",
  "tasks.read",
  "tasks.write",
  "documents.read",
  "documents.write",
  "news.read",
  "news.write",
  "discipleship.read",
  "discipleship.write",
  "missions.read",
  "missions.write",
  "settings.read",
];

export const ROLE_PERMISSION_MAP: Record<RoleCode, readonly string[]> = {
  super_admin: allPermissionCodes,
  pastor: allPermissionCodes,
  treasurer: [
    "people.read",
    "org.read",
    "events.read",
    "finance.read",
    "finance.write",
    "documents.read",
    "news.read",
    "reports.read",
    "settings.read",
  ],
  dept_leader: leaderOps,
  member: [
    "people.read",
    "events.read",
    "tasks.read",
    "documents.read",
    "news.read",
    "discipleship.read",
    "settings.read",
  ],
  viewer: ["people.read", "events.read", "news.read", "settings.read"],
};

export const isRoleCode = (value: string): value is RoleCode =>
  (ROLE_CODES as readonly string[]).includes(value);

export const highestAccessTier = (roleCodes: string[]): AccessTier => {
  const tiers = roleCodes
    .filter(isRoleCode)
    .map((code) => ROLE_TIER[code]);
  if (tiers.includes("manage")) {
    return "manage";
  }
  if (tiers.includes("edit")) {
    return "edit";
  }
  return "view";
};

export const accessLevelFor = (
  permissionCodes: string[],
  module: string,
): AccessLevel => {
  if (module === "settings") {
    if (permissionCodes.includes("settings.write")) {
      return "manage";
    }
    if (permissionCodes.includes("settings.read")) {
      return "view";
    }
    return "none";
  }

  if (permissionCodes.includes(`${module}.write`)) {
    return "edit";
  }
  if (permissionCodes.includes(`${module}.read`)) {
    return "view";
  }
  return "none";
};

export const roleNeedsOrgScope = (roleCode: string): boolean =>
  roleCode === "dept_leader";

export const canGrantRole = (
  actorRoleCodes: string[],
  targetRoleCode: string,
): boolean => {
  if (!isRoleCode(targetRoleCode)) {
    return false;
  }
  if (targetRoleCode === "super_admin") {
    return actorRoleCodes.includes("super_admin");
  }
  return actorRoleCodes.some(
    (code) => isRoleCode(code) && ROLE_TIER[code] === "manage",
  );
};

export const matrixLevelForRole = (
  roleCode: string,
  module: PolicyModule,
): AccessLevel => {
  if (!isRoleCode(roleCode)) {
    return "none";
  }
  return accessLevelFor([...ROLE_PERMISSION_MAP[roleCode]], module);
};
