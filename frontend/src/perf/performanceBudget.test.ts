import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PRIMARY_TEXT_BUDGET_MS,
  PRIMARY_TEXT_TIMING_METRICS,
  RESOURCE_SIZE_BUDGETS_KIB,
  LIGHTHOUSE_BUDGET_FILENAME,
  type LighthouseBudget,
} from "./performanceBudget.js";

/**
 * Performance-budget check for primary text (task 13.2).
 *
 * Requirement 10.2: WHEN a Visitor opens a Site_Detail_Page on a mobile broadband
 *   connection, THE Heritage_Website SHALL render readable primary text content
 *   within 3 seconds.
 *
 * HONESTY NOTE: True "primary text within 3s on mobile broadband" validation needs
 * a real Lighthouse run against a deployment under a throttled mobile profile (wired
 * via the `perf:lighthouse` npm script). CI cannot reach a live deployment, so this
 * test *encodes and guards* the 3s target: it asserts the committed Lighthouse
 * budget declares a primary-text timing budget of <= 3000 ms and that the budget file
 * mirrors the `performanceBudget.ts` source of truth. A lightweight built-payload
 * guard runs only when `dist/` is present, and skips gracefully otherwise so CI does
 * not depend on a build.
 */

/** Walk up from this test file to the frontend workspace root (holds the budget file). */
function findFrontendRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 12; i++) {
    if (existsSync(join(dir, LIGHTHOUSE_BUDGET_FILENAME))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error(
    `Could not locate frontend root containing ${LIGHTHOUSE_BUDGET_FILENAME}`,
  );
}

const FRONTEND_ROOT = findFrontendRoot();
const DIST_ASSETS_DIR = join(FRONTEND_ROOT, "dist", "assets");

let budgets: LighthouseBudget[];

beforeAll(() => {
  const raw = readFileSync(join(FRONTEND_ROOT, LIGHTHOUSE_BUDGET_FILENAME), "utf8");
  budgets = JSON.parse(raw) as LighthouseBudget[];
});

describe("Performance budget: primary text renders within 3s (Req 10.2)", () => {
  it("the source-of-truth primary-text budget equals the 3s requirement ceiling", () => {
    // The requirement is a hard 3-second ceiling; the source of truth must encode it.
    expect(PRIMARY_TEXT_BUDGET_MS).toBe(3000);
  });

  it("the committed budget file is a non-empty, well-formed Lighthouse budget array", () => {
    expect(Array.isArray(budgets)).toBe(true);
    expect(budgets.length).toBeGreaterThanOrEqual(1);
    for (const b of budgets) {
      expect(typeof b.path).toBe("string");
      expect(Array.isArray(b.timings)).toBe(true);
      expect(Array.isArray(b.resourceSizes)).toBe(true);
    }
  });

  it("declares a first-contentful-paint budget that is present and <= 3000 ms", () => {
    // FCP is the earliest moment readable primary text can appear; it must be
    // budgeted at or under the 3s ceiling for every budgeted path.
    for (const b of budgets) {
      const fcp = b.timings.find((t) => t.metric === "first-contentful-paint");
      expect(fcp, `path ${b.path} is missing a first-contentful-paint budget`).toBeDefined();
      expect(fcp!.budget).toBeGreaterThan(0);
      expect(fcp!.budget).toBeLessThanOrEqual(PRIMARY_TEXT_BUDGET_MS);
    }
  });

  it("keeps every primary-text timing metric within the 3s ceiling", () => {
    // Both FCP and LCP (the "primary text visible" proxies) must be <= 3000 ms.
    for (const b of budgets) {
      for (const metric of PRIMARY_TEXT_TIMING_METRICS) {
        const timing = b.timings.find((t) => t.metric === metric);
        expect(timing, `path ${b.path} is missing a ${metric} budget`).toBeDefined();
        expect(timing!.budget).toBeLessThanOrEqual(PRIMARY_TEXT_BUDGET_MS);
      }
    }
  });

  it("mirrors the resource-size budgets from the source of truth", () => {
    // The committed file must match performanceBudget.ts so the two never drift.
    for (const b of budgets) {
      for (const [resourceType, expectedKiB] of Object.entries(RESOURCE_SIZE_BUDGETS_KIB)) {
        const entry = b.resourceSizes.find((r) => r.resourceType === resourceType);
        expect(
          entry,
          `path ${b.path} is missing a ${resourceType} resource-size budget`,
        ).toBeDefined();
        expect(entry!.budget).toBe(expectedKiB);
      }
    }
  });
});

describe("Performance budget: built payload guard (soft — skips without a build)", () => {
  const distBuilt = existsSync(DIST_ASSETS_DIR);

  it.skipIf(!distBuilt)(
    "the built initial JS + CSS payload stays within the total resource-size budget",
    () => {
      // Sum the emitted script + stylesheet bytes in dist/assets. This approximates
      // the initial transfer that must arrive quickly on mobile broadband for primary
      // text to render inside the 3s window (Req 10.2). Guarded by skipIf so a missing
      // build never fails CI.
      let jsCssBytes = 0;
      for (const name of readdirSync(DIST_ASSETS_DIR)) {
        if (name.endsWith(".js") || name.endsWith(".css")) {
          jsCssBytes += statSync(join(DIST_ASSETS_DIR, name)).size;
        }
      }

      const jsCssKiB = jsCssBytes / 1024;
      const totalBudgetKiB = RESOURCE_SIZE_BUDGETS_KIB.total;

      expect(jsCssKiB).toBeGreaterThan(0);
      expect(
        jsCssKiB,
        `built JS+CSS payload ${jsCssKiB.toFixed(1)} KiB exceeds total budget ${totalBudgetKiB} KiB`,
      ).toBeLessThanOrEqual(totalBudgetKiB);
    },
  );
});
