import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { resolveField } from "./index.js";
import type { Locale, LocalizedText } from "./index.js";

/**
 * Property-based test for language resolution with fallback.
 *
 * Feature: shanxi-heritage-website, Property 12: Language resolution with fallback
 *
 * Validates: Requirements 9.1, 9.2, 9.3
 */
describe("localize.resolveField — Property 12: Language resolution with fallback", () => {
  // A LocalizedText whose `zh` is always present and non-empty, and whose `en`
  // is sometimes present (possibly empty) and sometimes absent.
  const localizedTextArb: fc.Arbitrary<LocalizedText> = fc.record(
    {
      zh: fc.string({ minLength: 1 }).filter((s) => s !== ""),
      en: fc.option(fc.string(), { nil: undefined }),
    },
    { requiredKeys: ["zh"] },
  );

  const localeArb: fc.Arbitrary<Locale> = fc.constantFrom("zh", "en");

  it("returns selected language when present/non-empty, otherwise zh, and never empty when zh is present", () => {
    fc.assert(
      fc.property(localizedTextArb, localeArb, (text, locale) => {
        // resolveField reads a LocalizedText-valued field from a record.
        const site = { name: text };
        const resolved = resolveField(site, "name", locale);

        const selected = text[locale];
        if (selected !== undefined && selected !== "") {
          // Selected-language value is present and non-empty: it is returned.
          expect(resolved).toBe(selected);
        } else {
          // Otherwise fall back to the default Chinese (zh) value.
          expect(resolved).toBe(text.zh);
        }

        // Whenever the default (zh) value is present and non-empty, the
        // resolved value is never empty.
        expect(resolved).not.toBe("");
      }),
      { numRuns: 200 },
    );
  });
});
