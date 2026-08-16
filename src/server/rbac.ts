export type RoleGrant = {
  roleCode: string;
  permissionCodes: string[];
  orgUnitId: string | null;
};

export const collectPermissionCodes = (grants: RoleGrant[]): string[] => [
  ...new Set(grants.flatMap((grant) => grant.permissionCodes)),
];

export const hasGlobalPermission = (
  grants: RoleGrant[],
  code: string,
): boolean =>
  grants.some(
    (grant) => grant.orgUnitId === null && grant.permissionCodes.includes(code),
  );

export const scopedOrgUnitIdsFor = (
  grants: RoleGrant[],
  code: string,
): string[] =>
  grants
    .filter(
      (grant) =>
        grant.orgUnitId !== null && grant.permissionCodes.includes(code),
    )
    .map((grant) => grant.orgUnitId as string);

export const hasPermission = (
  grants: RoleGrant[],
  code: string,
  orgUnitId?: string | null,
): boolean => {
  if (hasGlobalPermission(grants, code)) {
    return true;
  }

  if (!orgUnitId) {
    return grants.some((grant) => grant.permissionCodes.includes(code));
  }

  return scopedOrgUnitIdsFor(grants, code).includes(orgUnitId);
};

export const canAccessPerson = (input: {
  grants: RoleGrant[];
  permission: "people.read" | "people.write";
  ownPersonId: string | null;
  targetPersonId: string;
  targetOrgUnitIds: string[];
}): boolean => {
  const isSelf =
    input.ownPersonId !== null && input.ownPersonId === input.targetPersonId;

  if (isSelf && input.permission === "people.read") {
    return true;
  }

  if (hasGlobalPermission(input.grants, input.permission)) {
    return true;
  }

  const scoped = scopedOrgUnitIdsFor(input.grants, input.permission);
  return scoped.some((id) => input.targetOrgUnitIds.includes(id));
};

export const countLiveMemberships = (
  rows: Array<{ endedOn: Date | string | null; status: string }>,
): number =>
  rows.filter((row) => row.endedOn == null && row.status === "active").length;

export const internDaysRemaining = (
  internshipEndsOn: Date | string | null,
  today = new Date(),
): number | null => {
  if (!internshipEndsOn) {
    return null;
  }

  const end = new Date(internshipEndsOn);
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
};

export const personDisplayName = (person: {
  familyName: string;
  givenName: string;
  preferredName?: string | null;
}): string => {
  const preferred = person.preferredName?.trim();
  if (preferred) {
    return preferred;
  }
  return `${person.familyName} ${person.givenName}`.trim();
};

export const slugify = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
