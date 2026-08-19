import { describe, expect, it } from "vitest";

import {
  accessLevelFor,
  canGrantRole,
  highestAccessTier,
  isRoleCode,
  matrixLevelForRole,
  roleNeedsOrgScope,
} from "@/server/access-policy";

describe("access tiers", () => {
  it("maps roles to manage / edit / view", () => {
    expect(highestAccessTier(["viewer"])).toBe("view");
    expect(highestAccessTier(["member", "viewer"])).toBe("view");
    expect(highestAccessTier(["treasurer"])).toBe("edit");
    expect(highestAccessTier(["dept_leader", "member"])).toBe("edit");
    expect(highestAccessTier(["pastor"])).toBe("manage");
    expect(highestAccessTier(["super_admin", "viewer"])).toBe("manage");
  });

  it("treats unknown roles as view", () => {
    expect(highestAccessTier(["unknown"])).toBe("view");
    expect(isRoleCode("pastor")).toBe(true);
    expect(isRoleCode("guest")).toBe(false);
  });
});

describe("module levels", () => {
  it("uses write as edit and settings.write as manage", () => {
    expect(accessLevelFor(["people.read"], "people")).toBe("view");
    expect(accessLevelFor(["people.read", "people.write"], "people")).toBe(
      "edit",
    );
    expect(accessLevelFor(["finance.read"], "finance")).toBe("view");
    expect(accessLevelFor(["settings.read"], "settings")).toBe("view");
    expect(
      accessLevelFor(["settings.read", "settings.write"], "settings"),
    ).toBe("manage");
    expect(accessLevelFor([], "people")).toBe("none");
  });

  it("matches the published matrix for viewer vs pastor", () => {
    expect(matrixLevelForRole("viewer", "people")).toBe("view");
    expect(matrixLevelForRole("viewer", "finance")).toBe("none");
    expect(matrixLevelForRole("treasurer", "finance")).toBe("edit");
    expect(matrixLevelForRole("pastor", "settings")).toBe("manage");
    expect(matrixLevelForRole("member", "settings")).toBe("view");
  });
});

describe("role assignment rules", () => {
  it("requires org scope for department leaders", () => {
    expect(roleNeedsOrgScope("dept_leader")).toBe(true);
    expect(roleNeedsOrgScope("member")).toBe(false);
  });

  it("only super_admin can grant super_admin", () => {
    expect(canGrantRole(["pastor"], "super_admin")).toBe(false);
    expect(canGrantRole(["super_admin"], "super_admin")).toBe(true);
    expect(canGrantRole(["pastor"], "dept_leader")).toBe(true);
    expect(canGrantRole(["member"], "viewer")).toBe(false);
  });
});
