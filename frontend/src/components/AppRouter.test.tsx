/**
 * Unit / example tests for AppRouter deep-link rendering and the Content_API
 * request-lifecycle UI states (task 9.3). These are example/unit tests — NOT
 * property tests — driving the router with an injected `initialPath` (to
 * simulate a QR-scan deep link) and an injected `fetchImpl` (to return
 * 200/404/503/pending deterministically, no network involved).
 *
 * Coverage:
 *  - Direct deep-link render (Req 2.1, 2.5): opening `/sites/:slug` directly
 *    resolves and renders the SiteDetailPage without first visiting the
 *    directory; a locale-prefixed deep link `/en/sites/:slug` resolves the
 *    English content.
 *  - Not-found state (Req 2.4): a 404 shows `not-found-state` with a link back
 *    to the Site_Directory (`not-found-state-home-link`).
 *  - Loading state (Req 10.1): while the request is pending, `loading-indicator`
 *    is shown.
 *  - Error + retry (Req 6.5): a 503 (or a network throw) shows `error-state`
 *    with a retry button; clicking retry (`error-state-retry`) re-issues the
 *    request, and a subsequent success renders the detail page.
 */

import { afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  cleanup,
} from "@testing-library/react";
import type { HeritageSite } from "@shanxi/shared";
import { AppRouter } from "./AppRouter.js";
import type { FetchImpl } from "./AppRouter.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/**
 * A valid, published Heritage_Site fixture with bilingual (zh/en) localized
 * text and one image media reference — enough for the detail page to render
 * its name, description, history, location, and image gallery.
 */
const site: HeritageSite = {
  _id: "000000000000000000000001",
  slug: "yungang-grottoes",
  name: { zh: "云冈石窟", en: "Yungang Grottoes" },
  summary: { zh: "北魏石窟艺术", en: "Northern Wei cave art" },
  description: { zh: "云冈石窟的描述", en: "Yungang Grottoes description" },
  history: { zh: "北魏历史背景", en: "Northern Wei historical background" },
  location: {
    lat: 40.11,
    lng: 113.13,
    placeName: { zh: "大同", en: "Datong" },
  },
  category: "grottoes",
  media: [
    {
      key: "yungang/thumb.jpg",
      type: "image",
      alt: { zh: "云冈石窟缩略图", en: "Yungang thumbnail" },
      isThumbnail: true,
    },
  ],
  published: true,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

/** Build a JSON Response with the given status and body. */
function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("AppRouter static hosting", () => {
  it("loads a direct detail from the emitted JSON rather than a missing API", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, site));
    render(<AppRouter contentMode="static" initialPath="/en/sites/yungang-grottoes" fetchImpl={fetchImpl} />);
    await screen.findByTestId("site-detail-name");
    expect(fetchImpl).toHaveBeenCalledWith("/content/sites/yungang-grottoes.json");
  });
  it("loads the static directory", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, []));
    render(<AppRouter contentMode="static" initialPath="/en" fetchImpl={fetchImpl} />);
    await screen.findByTestId("site-directory-empty");
    expect(fetchImpl).toHaveBeenCalledWith("/content/sites.json");
  });
  it("preserves the not-found state for a missing static record", async () => {
    render(<AppRouter contentMode="static" initialPath="/en/sites/missing" fetchImpl={async () => jsonResponse(404, {})} />);
    await screen.findByTestId("not-found-state");
  });
});

describe("AppRouter deep-link render (Req 2.1, 2.5)", () => {
  it("retains the language in URLs and localizes the site heading", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () => jsonResponse(200, site));
    render(<AppRouter initialPath="/en/sites/yungang-grottoes" fetchImpl={fetchImpl} />);
    await screen.findByTestId("site-detail-name");
    expect(screen.getByTestId("app-home-link")).toHaveTextContent("Shanxi");
    expect(document.documentElement.lang).toBe("en");
    fireEvent.click(screen.getByRole("button", { name: /^中文$/ }));
    await waitFor(() => expect(window.location.pathname).toBe("/zh/sites/yungang-grottoes"));
    expect(document.documentElement.lang).toBe("zh");
    fireEvent.click(screen.getByRole("button", { name: /^English$/ }));
    expect(window.location.pathname).toBe("/en/sites/yungang-grottoes");
    expect(screen.getByTestId("app-home-link")).toHaveAttribute("href", "/en");
  });
  it("renders the SiteDetailPage for a direct /sites/:slug deep link without visiting the directory", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () => jsonResponse(200, site));

    render(
      <AppRouter initialPath="/sites/yungang-grottoes" fetchImpl={fetchImpl} />,
    );

    // The detail view is active from first paint — the directory is never shown.
    expect(screen.getByTestId("app-detail-view")).toBeInTheDocument();
    expect(screen.queryByTestId("app-directory-view")).toBeNull();

    // Once the fetch resolves, the detail page renders with the resolved name.
    await waitFor(() => {
      expect(screen.getByTestId("site-detail")).toBeInTheDocument();
    });
    // Default locale is Chinese (Req 9.1).
    expect(screen.getByTestId("site-detail-name")).toHaveTextContent("云冈石窟");

    // The request targeted the by-slug Content_API endpoint.
    expect(fetchImpl).toHaveBeenCalledWith("/api/sites/yungang-grottoes");
  });

  it("resolves English content for a locale-prefixed deep link /en/sites/:slug", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () => jsonResponse(200, site));

    render(
      <AppRouter
        initialPath="/en/sites/yungang-grottoes"
        fetchImpl={fetchImpl}
      />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("site-detail-name")).toBeInTheDocument();
    });
    // The `/en` prefix selects English resolution for the name.
    expect(screen.getByTestId("site-detail-name")).toHaveTextContent(
      "Yungang Grottoes",
    );
  });
});

describe("AppRouter not-found state (Req 2.4)", () => {
  it("shows the not-found state with a link back to the directory on a 404", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () =>
      jsonResponse(404, {
        error: "SITE_NOT_FOUND",
        message: "No published heritage site matches the requested identifier.",
      }),
    );

    render(
      <AppRouter initialPath="/sites/does-not-exist" fetchImpl={fetchImpl} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("not-found-state")).toBeInTheDocument();
    });
    // A link back to the Site_Directory is provided.
    expect(
      screen.getByTestId("not-found-state-home-link"),
    ).toBeInTheDocument();
    // The detail page itself did not render.
    expect(screen.queryByTestId("site-detail")).toBeNull();
  });
});

describe("AppRouter loading state (Req 10.1)", () => {
  it("shows the loading indicator while the request is in progress", () => {
    // A never-resolving fetch keeps the request pending indefinitely.
    const fetchImpl: FetchImpl = vi.fn(
      () => new Promise<Response>(() => {}),
    );

    render(
      <AppRouter initialPath="/sites/yungang-grottoes" fetchImpl={fetchImpl} />,
    );

    expect(screen.getByTestId("loading-indicator")).toBeInTheDocument();
    // While loading, none of the terminal states are shown.
    expect(screen.queryByTestId("site-detail")).toBeNull();
    expect(screen.queryByTestId("error-state")).toBeNull();
    expect(screen.queryByTestId("not-found-state")).toBeNull();
  });
});

describe("AppRouter error + retry state (Req 6.5)", () => {
  it("shows the error state with a retry action on a 503", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () =>
      jsonResponse(503, {
        error: "DATABASE_UNAVAILABLE",
        message: "The content service is temporarily unavailable.",
      }),
    );

    render(
      <AppRouter initialPath="/sites/yungang-grottoes" fetchImpl={fetchImpl} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("error-state")).toBeInTheDocument();
    });
    expect(screen.getByTestId("error-state-retry")).toBeInTheDocument();
  });

  it("shows the error state when the fetch rejects (network failure)", async () => {
    const fetchImpl: FetchImpl = vi.fn(async () => {
      throw new Error("network down");
    });

    render(
      <AppRouter initialPath="/sites/yungang-grottoes" fetchImpl={fetchImpl} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("error-state")).toBeInTheDocument();
    });
    expect(screen.getByTestId("error-state-retry")).toBeInTheDocument();
  });

  it("re-issues the request when retry is clicked and renders the detail on success", async () => {
    // Fail on the first call (503), then succeed on the retry (200).
    const fetchImpl: FetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(503, { error: "DATABASE_UNAVAILABLE", message: "down" }),
      )
      .mockResolvedValueOnce(jsonResponse(200, site));

    render(
      <AppRouter initialPath="/sites/yungang-grottoes" fetchImpl={fetchImpl} />,
    );

    // First: the error state appears.
    await waitFor(() => {
      expect(screen.getByTestId("error-state")).toBeInTheDocument();
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    // Clicking retry re-issues the request.
    fireEvent.click(screen.getByTestId("error-state-retry"));

    // On the successful second attempt the detail page renders.
    await waitFor(() => {
      expect(screen.getByTestId("site-detail")).toBeInTheDocument();
    });
    expect(screen.getByTestId("site-detail-name")).toHaveTextContent("云冈石窟");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    // The error state is cleared after a successful retry.
    expect(screen.queryByTestId("error-state")).toBeNull();
  });
});
