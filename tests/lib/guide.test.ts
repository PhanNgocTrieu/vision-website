import { describe, expect, it } from "vitest";

import {
  APP_GUIDE_SECTIONS,
  helpHrefForNav,
  isAppGuideSection,
  isPublicGuideSection,
  PUBLIC_GUIDE_SECTIONS,
} from "@/lib/guide";

describe("guide sections", () => {
  it("keeps public and app section ids unique", () => {
    expect(new Set(PUBLIC_GUIDE_SECTIONS).size).toBe(PUBLIC_GUIDE_SECTIONS.length);
    expect(new Set(APP_GUIDE_SECTIONS).size).toBe(APP_GUIDE_SECTIONS.length);
  });

  it("recognizes known section ids", () => {
    expect(isPublicGuideSection("welcome")).toBe(true);
    expect(isPublicGuideSection("finance")).toBe(false);
    expect(isAppGuideSection("people")).toBe(true);
    expect(isAppGuideSection("welcome")).toBe(false);
  });

  it("builds help anchors from nav keys", () => {
    expect(helpHrefForNav("dashboard")).toBe("/help");
    expect(helpHrefForNav("people")).toBe("/help#people");
    expect(helpHrefForNav("unknown")).toBe("/help");
  });
});
