import { afterEach, describe, it, expect, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { App } from "./App.js";

/**
 * Smoke test for the frontend workspace: confirms React + jsdom +
 * Testing Library render pipeline works. Real component tests are added by
 * later tasks.
 */
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.history.replaceState({}, "", "/"); });
describe("frontend workspace setup", () => {
  it("opens in English for international colleagues", async () => {
    window.history.replaceState({}, "", "/");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { status: 200 })));
    render(<App />);
    await screen.findByTestId("site-directory-empty");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Shanxi",
    );
    expect(screen.getByRole("button", { name: /^English$/ })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("en");
    expect(fetch).toHaveBeenCalledWith("/content/sites.json", undefined);
  });
});
