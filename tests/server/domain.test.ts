import { describe, expect, it } from "vitest";

import {
  attendanceCount,
  bookingsOverlap,
  canViewDocument,
  formatVnd,
  isLeaderRole,
  isOverdueTask,
  monthGrid,
  sumByDirection,
} from "@/server/domain";

describe("bookingsOverlap", () => {
  it("detects overlapping room bookings", () => {
    expect(
      bookingsOverlap(
        "2026-08-16T08:00:00Z",
        "2026-08-16T10:00:00Z",
        "2026-08-16T09:00:00Z",
        "2026-08-16T11:00:00Z",
      ),
    ).toBe(true);
  });

  it("allows back-to-back bookings", () => {
    expect(
      bookingsOverlap(
        "2026-08-16T08:00:00Z",
        "2026-08-16T10:00:00Z",
        "2026-08-16T10:00:00Z",
        "2026-08-16T12:00:00Z",
      ),
    ).toBe(false);
  });
});

describe("attendanceCount", () => {
  it("counts only attended rows", () => {
    expect(
      attendanceCount([
        { status: "registered" },
        { status: "attended" },
        { status: "attended" },
        { status: "no_show" },
      ]),
    ).toBe(2);
  });
});

describe("sumByDirection", () => {
  it("sums income and expense without double-counting", () => {
    expect(
      sumByDirection([
        { direction: "in", amount: "1000000" },
        { direction: "in", amount: 500000 },
        { direction: "out", amount: "200000" },
        { direction: "out", amount: "100000", deletedAt: "2026-08-01" },
      ]),
    ).toEqual({ income: 1_500_000, expense: 200_000, net: 1_300_000 });
  });
});

describe("document visibility", () => {
  it("hides leader files from anonymous visitors", () => {
    expect(canViewDocument("public", false, false)).toBe(true);
    expect(canViewDocument("members", false, false)).toBe(false);
    expect(canViewDocument("members", true, false)).toBe(true);
    expect(canViewDocument("leaders", true, false)).toBe(false);
    expect(canViewDocument("leaders", true, true)).toBe(true);
  });

  it("treats pastor as a leader", () => {
    expect(isLeaderRole(["member"])).toBe(false);
    expect(isLeaderRole(["pastor"])).toBe(true);
  });
});

describe("calendar and tasks", () => {
  it("builds a Monday-first month grid", () => {
    const cells = monthGrid(2026, 8);
    expect(cells[0]?.date).toBe("2026-07-27");
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
    expect(cells.length % 7).toBe(0);
  });

  it("marks overdue open tasks", () => {
    const today = new Date("2026-08-16T00:00:00Z");
    expect(isOverdueTask("2026-08-15", "open", today)).toBe(true);
    expect(isOverdueTask("2026-08-16", "open", today)).toBe(false);
    expect(isOverdueTask("2026-08-01", "done", today)).toBe(false);
  });
});

describe("formatVnd", () => {
  it("formats Vietnamese dong", () => {
    expect(formatVnd(1_000_000)).toContain("1");
    expect(formatVnd(1_000_000)).toContain("₫");
  });
});
