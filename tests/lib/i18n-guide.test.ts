import { describe, expect, it } from "vitest";

import en from "@/i18n/messages/en.json";
import ko from "@/i18n/messages/ko.json";
import vi from "@/i18n/messages/vi.json";
import { APP_GUIDE_SECTIONS, PUBLIC_GUIDE_SECTIONS } from "@/lib/guide";

describe("guide copy", () => {
  it("has matching public and app guide keys in vi, en, and ko", () => {
    for (const messages of [vi, en, ko]) {
      for (const id of PUBLIC_GUIDE_SECTIONS) {
        expect(messages.guide[id].title.length).toBeGreaterThan(0);
        expect(messages.guide[id].body.length).toBeGreaterThan(0);
      }
      for (const id of APP_GUIDE_SECTIONS) {
        expect(messages.help[id].title.length).toBeGreaterThan(0);
        expect(messages.help[id].body.length).toBeGreaterThan(0);
      }
    }
  });
});
