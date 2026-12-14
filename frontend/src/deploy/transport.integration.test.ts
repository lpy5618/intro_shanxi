import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import {
  HSTS_HEADER_NAME,
  HSTS_HEADER_VALUE,
  SECURITY_HEADERS,
  SECURITY_HEADERS_PATTERN,
  SPA_REWRITE_TARGET,
  SPA_REWRITE_STATUS,
  SPA_REWRITE_SOURCE,
} from "./securityHeaders.js";

/**
 * Integration tests for transport enforcement (task 12.3).
 *
 * Requirement 11.3: WHEN a Visitor requests any Site_Detail_Page URL over HTTPS,
 *   THE Heritage_Website SHALL serve the response over an encrypted connection.
 * Requirement 11.4: IF the Heritage_Website cannot maintain an encrypted connection,
 *   THEN THE Heritage_Website SHALL refuse to serve a response rather than serve
 *   unencrypted content.
 *
 * Because CI cannot reach a live AWS Amplify endpoint, these tests assert the
 * committed transport configuration that mechanically enforces HTTPS/no-downgrade:
 * the Strict-Transport-Security (HSTS) response header in `customHttp.yml` is what
 * makes conforming browsers refuse to downgrade to plain HTTP (Req 11.4), and the
 * SPA rewrite in `amplify/redirects.json` lets deep links resolve over HTTPS on
 * first paint (supports Req 11.3 for any Site_Detail_Page URL).
 *
 * `frontend/src/deploy/securityHeaders.ts` is the source of truth; the config files
 * are asserted to mirror it.
 */

/** Walk up from this test file to the repo root (the dir that holds customHttp.yml). */
function findRepoRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 12; i++) {
    if (existsSync(join(dir, "customHttp.yml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error("Could not locate repo root containing customHttp.yml");
}

const REPO_ROOT = findRepoRoot();

let customHttpText: string;

beforeAll(() => {
  customHttpText = readFileSync(join(REPO_ROOT, "customHttp.yml"), "utf8");
});

describe("Amplify monorepo configuration", () => {
  it("uses matching application roots for builds and response headers", () => {
    const build = parse(readFileSync(join(REPO_ROOT, "amplify.yml"), "utf8"));
    const headers = parse(customHttpText);
    expect(build.applications).toHaveLength(1);
    expect(headers.applications).toHaveLength(1);
    expect(build.applications[0].appRoot).toBe("frontend");
    expect(headers.applications[0].appRoot).toBe(build.applications[0].appRoot);
    expect(build.applications[0].frontend.buildPath).toBe("/");
    expect(build.applications[0].frontend.artifacts.baseDirectory).toBe("frontend/dist");
    const rules = headers.applications[0].customHeaders;
    expect(rules[0].pattern).toBe(SECURITY_HEADERS_PATTERN);
    expect(Object.fromEntries(rules[0].headers.map((header: { key: string; value: string }) => [header.key, header.value]))).toEqual(SECURITY_HEADERS);
    expect(headers).not.toHaveProperty("customHeaders");
  });
});

describe("Transport enforcement: HSTS refuses downgrade to unencrypted (Req 11.3, 11.4)", () => {
  it("customHttp.yml declares the HSTS header value from the source of truth, applied to all paths", () => {
    // The header name and its exact value (from securityHeaders.ts) must appear
    // in the committed Amplify custom-headers config.
    expect(customHttpText).toContain(HSTS_HEADER_NAME);
    expect(customHttpText).toContain(HSTS_HEADER_VALUE);

    // The rule must apply to every path (pattern "**"), so HSTS is set on all
    // responses including every Site_Detail_Page URL.
    expect(SECURITY_HEADERS_PATTERN).toBe("**");
    expect(customHttpText).toMatch(/pattern:\s*['"]?\*\*['"]?/);
  });

  it("HSTS uses a strong max-age (>= 31536000) and includes subdomains — browsers refuse HTTP", () => {
    // Parse max-age out of the source-of-truth value and assert it is at least
    // one year. This directive is the mechanism by which a conforming browser
    // upgrades/refuses plain-HTTP requests rather than downgrading (Req 11.4).
    const maxAgeMatch = /max-age=(\d+)/.exec(HSTS_HEADER_VALUE);
    expect(maxAgeMatch).not.toBeNull();
    const maxAge = Number(maxAgeMatch![1]);
    expect(maxAge).toBeGreaterThanOrEqual(31536000);

    expect(HSTS_HEADER_VALUE).toContain("includeSubDomains");

    // And the committed yml carries the same strong directive.
    const ymlMaxAge = /max-age=(\d+)/.exec(customHttpText);
    expect(ymlMaxAge).not.toBeNull();
    expect(Number(ymlMaxAge![1])).toBeGreaterThanOrEqual(31536000);
    expect(customHttpText).toContain("includeSubDomains");
  });

  it("SECURITY_HEADERS contains the HSTS entry and every configured header appears in customHttp.yml", () => {
    // HSTS must be part of the security header set.
    expect(SECURITY_HEADERS[HSTS_HEADER_NAME]).toBe(HSTS_HEADER_VALUE);

    // Every configured security header (name + value) must be mirrored in the yml.
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      expect(customHttpText, `customHttp.yml missing header name: ${name}`).toContain(name);
      expect(customHttpText, `customHttp.yml missing header value for ${name}: ${value}`).toContain(
        value,
      );
    }
  });
});

describe("Transport enforcement: SPA deep-link rewrite serves detail pages over HTTPS (Req 11.3)", () => {
  it("amplify/redirects.json parses and contains the SPA rewrite (target /index.html, status 200)", () => {
    const raw = readFileSync(join(REPO_ROOT, "amplify", "redirects.json"), "utf8");
    const rules = JSON.parse(raw) as Array<{
      source: string;
      target: string;
      status: string;
    }>;

    expect(Array.isArray(rules)).toBe(true);
    expect(rules.length).toBeGreaterThanOrEqual(1);

    // A rewrite (status 200, not a 3xx redirect) to index.html so any
    // Site_Detail_Page deep link boots the SPA and resolves over HTTPS.
    const spaRule = rules.find(
      (r) => r.target === SPA_REWRITE_TARGET && String(r.status) === SPA_REWRITE_STATUS,
    );
    expect(spaRule, "no SPA rewrite rule (target /index.html, status 200) found").toBeDefined();
    expect(spaRule!.target).toBe("/index.html");
    expect(String(spaRule!.status)).toBe("200");

    // The rewrite source must mirror the source of truth exactly.
    expect(spaRule!.source).toBe(SPA_REWRITE_SOURCE);
  });
});

describe("Transport enforcement: documentation records HTTPS/HSTS enforcement", () => {
  it("DEPLOYMENT.md documents HTTPS and HSTS enforcement", () => {
    const deploymentDoc = readFileSync(join(REPO_ROOT, "DEPLOYMENT.md"), "utf8");
    expect(deploymentDoc).toContain("HTTPS");
    expect(deploymentDoc).toMatch(/HSTS|Strict-Transport-Security/);
  });
});
