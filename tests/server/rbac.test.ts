import { describe, expect, it } from "vitest";

import {
  canAccessPerson,
  countLiveMemberships,
  hasGlobalPermission,
  hasPermission,
  internDaysRemaining,
  personDisplayName,
  slugify,
  type RoleGrant,
} from "@/server/rbac";

const admin: RoleGrant = {
  roleCode: "pastor",
  permissionCodes: ["people.read", "people.write", "org.read", "org.write"],
  orgUnitId: null,
};

const leader: RoleGrant = {
  roleCode: "dept_leader",
  permissionCodes: ["people.read", "people.write", "org.read", "org.write"],
  orgUnitId: "ban-tn",
};

const member: RoleGrant = {
  roleCode: "member",
  permissionCodes: ["people.read"],
  orgUnitId: null,
};

describe("hasPermission", () => {
  it("allows global pastor grants", () => {
    expect(hasGlobalPermission([admin], "people.write")).toBe(true);
    expect(hasPermission([admin], "people.write")).toBe(true);
  });

  it("scopes department leaders to their unit", () => {
    expect(hasPermission([leader], "people.write", "ban-tn")).toBe(true);
    expect(hasPermission([leader], "people.write", "ban-nhi")).toBe(false);
  });
});

describe("canAccessPerson", () => {
  it("lets a member read their own record", () => {
    expect(
      canAccessPerson({
        grants: [member],
        permission: "people.read",
        ownPersonId: "p1",
        targetPersonId: "p1",
        targetOrgUnitIds: [],
      }),
    ).toBe(true);
  });

  it("does not let a member write their own record", () => {
    expect(
      canAccessPerson({
        grants: [member],
        permission: "people.write",
        ownPersonId: "p1",
        targetPersonId: "p1",
        targetOrgUnitIds: [],
      }),
    ).toBe(false);
  });

  it("lets a dept leader access people in their unit only", () => {
    expect(
      canAccessPerson({
        grants: [leader],
        permission: "people.read",
        ownPersonId: null,
        targetPersonId: "p2",
        targetOrgUnitIds: ["ban-tn"],
      }),
    ).toBe(true);
    expect(
      canAccessPerson({
        grants: [leader],
        permission: "people.read",
        ownPersonId: null,
        targetPersonId: "p3",
        targetOrgUnitIds: ["ban-nhi"],
      }),
    ).toBe(false);
  });
});

describe("membership helpers", () => {
  it("counts only live active memberships", () => {
    expect(
      countLiveMemberships([
        { endedOn: null, status: "active" },
        { endedOn: null, status: "intern" },
        { endedOn: "2026-01-01", status: "active" },
      ]),
    ).toBe(1);
  });

  it("computes intern days remaining", () => {
    const today = new Date("2026-08-16T00:00:00Z");
    expect(internDaysRemaining("2026-08-18", today)).toBe(2);
    expect(internDaysRemaining(null, today)).toBeNull();
  });
});

describe("display helpers", () => {
  it("prefers preferred name", () => {
    expect(
      personDisplayName({
        familyName: "Nguyen",
        givenName: "An",
        preferredName: "Andy",
      }),
    ).toBe("Andy");
  });

  it("slugifies vietnamese names", () => {
    expect(slugify("Ban Thanh Niên")).toBe("ban-thanh-nien");
  });
});
