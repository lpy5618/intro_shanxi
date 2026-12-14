/**
 * Performance budget constants for the Heritage_Website (Requirement 10.2).
 *
 * Requirement 10.2: WHEN a Visitor opens a Site_Detail_Page on a mobile broadband
 *   connection, THE Heritage_Website SHALL render readable primary text content
 *   within 3 seconds.
 *
 * This module is the single source of truth for the performance budget. The
 * committed Lighthouse budget file (`frontend/lighthouse-budget.json`) mirrors
 * these values, and the perf test (`performanceBudget.test.ts`) asserts both the
 * budget target and that the committed file matches this source of truth.
 *
 * HONESTY NOTE: A true "primary text within 3s on mobile broadband" validation
 * requires a real Lighthouse run against a deployed URL under a throttled mobile
 * profile (see the `perf:lighthouse` npm script). CI cannot reach a live
 * deployment, so the committed budget + this test *encode and guard* the 3s target
 * rather than measure it live. The budget file is what a real Lighthouse CI run is
 * wired to enforce in a deployment/preview environment.
 */

/**
 * The hard ceiling from Requirement 10.2: readable primary text must render within
 * 3 seconds (3000 ms) on mobile broadband. Any timing budget that stands in for
 * "primary text is visible" must be at or below this value.
 */
export const PRIMARY_TEXT_BUDGET_MS = 3000;

/**
 * Lighthouse metric ids that represent "readable primary text has rendered".
 *
 * - `first-contentful-paint` (FCP): the first text/image paint — the earliest
 *   moment any readable primary text can appear.
 * - `largest-contentful-paint` (LCP): the main content block paint — a stricter
 *   proxy that the primary text/hero content is on screen.
 *
 * Both are budgeted at or below {@link PRIMARY_TEXT_BUDGET_MS} so the 3s target is
 * enforced against the "primary text visible" moment (Req 10.2).
 */
export const PRIMARY_TEXT_TIMING_METRICS = [
  "first-contentful-paint",
  "largest-contentful-paint",
] as const;

export type PrimaryTextTimingMetric = (typeof PRIMARY_TEXT_TIMING_METRICS)[number];

/**
 * Resource-size budgets (in kibibytes) that approximate a payload deliverable
 * within the 3s mobile-broadband window. Keeping the critical script/total
 * payload small is what makes the primary-text timing budget achievable on a
 * throttled mobile connection. These are guard-rails, not the requirement itself.
 */
export const RESOURCE_SIZE_BUDGETS_KIB: Readonly<Record<string, number>> = Object.freeze({
  /** Initial JavaScript payload (parsed/blocking work dominates text render on mobile). */
  script: 200,
  /** Stylesheet payload — critical CSS must arrive for legible text. */
  stylesheet: 60,
  /** Document (HTML) payload. */
  document: 30,
  /** Total initial transfer across all resource types. */
  total: 500,
});

/**
 * A single Lighthouse timing budget entry.
 * @see https://github.com/GoogleChrome/lighthouse/blob/main/docs/performance-budgets.md
 */
export interface LighthouseTimingBudget {
  metric: string;
  /** Budget in milliseconds. */
  budget: number;
}

/** A single Lighthouse resource-size budget entry (budget in KiB). */
export interface LighthouseResourceBudget {
  resourceType: string;
  /** Budget in kibibytes (KiB). */
  budget: number;
}

/** The shape of one entry in the Lighthouse budget file. */
export interface LighthouseBudget {
  path: string;
  timings: LighthouseTimingBudget[];
  resourceSizes: LighthouseResourceBudget[];
}

/**
 * Path (relative to the frontend workspace root) of the committed Lighthouse
 * budget file that mirrors this source of truth and that `perf:lighthouse` runs
 * against a deployed URL.
 */
export const LIGHTHOUSE_BUDGET_FILENAME = "lighthouse-budget.json";
