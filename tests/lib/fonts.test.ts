import { describe, expect, it } from "vitest";

import { platformFontStack } from "@/lib/fonts";

describe("platformFontStack", () => {
  it("includes Windows and macOS fallbacks for body text", () => {
    const stack = platformFontStack();
    expect(stack.sans).toContain("Segoe UI");
    expect(stack.sans).toContain("-apple-system");
    expect(stack.sans).toContain("BlinkMacSystemFont");
    expect(stack.sans).toContain("Malgun Gothic");
    expect(stack.sans).toContain("Apple SD Gothic Neo");
  });

  it("uses a serif heading stack with platform fallbacks", () => {
    const stack = platformFontStack();
    expect(stack.heading).toContain("Fraunces");
    expect(stack.heading).toContain("Iowan Old Style");
    expect(stack.heading).toContain("Palatino Linotype");
  });
});
