import { describe, expect, it } from "vitest";

import { oppositeTheme, themeFromClassName } from "@/lib/theme";

describe("oppositeTheme", () => {
  it("toggles light and dark", () => {
    expect(oppositeTheme("light")).toBe("dark");
    expect(oppositeTheme("dark")).toBe("light");
  });
});

describe("themeFromClassName", () => {
  it("reads the dark class from the document class list", () => {
    expect(themeFromClassName("h-full antialiased")).toBe("light");
    expect(themeFromClassName("dark h-full antialiased")).toBe("dark");
  });
});
