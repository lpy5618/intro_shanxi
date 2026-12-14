/**
 * AppRouter — client-side routing with deep-link resolution for the
 * Heritage_Website SPA (design "Frontend Components" → `AppRouter`;
 * "Request Flows"; Req 2.1, 2.5, 6.5, 10.1).
 *
 * The router is intentionally lightweight: it derives the current view from
 * `window.location.pathname` (or an injected {@link AppRouterProps.initialPath}
 * for tests) and drives client-side transitions with the History API
 * (`pushState` + `popstate`). No external routing dependency is used.
 *
 * ## Routes
 * - `/`                       → Site_Directory (also `/zh`, `/en`).
 * - `/sites/:slug`            → Site_Detail_Page for `:slug`.
 * - `/{locale}/sites/:slug`   → Site_Detail_Page with `locale` ∈ {zh, en}
 *   used as the active Supported_Language.
 * - `/qr/:slug`, `/{locale}/qr/:slug` → Curator QR tool for `:slug`.
 * - anything else             → Site_Directory (safe default).
 *
 * ## Deep-link resolution (Req 2.1, 2.5)
 * When a detail URL is opened directly (the QR-scan path), the router matches
 * the detail route on first paint and immediately fetches the site by slug via
 * `GET {apiBaseUrl}/api/sites/{slug}` — no prior visit to the directory is
 * required. While the request is in flight a {@link LoadingIndicator} is shown
 * (Req 10.1); on success the {@link SiteDetailPage} renders; on 404 a
 * {@link NotFoundState} with a link to the directory (Req 2.4); on 503 or a
 * network error a {@link ErrorState} whose retry re-issues the request
 * (Req 6.4, 6.5).
 *
 * ## Injectable data access (for task 9.3 tests)
 * Data access is fully injectable so tests can drive routes and responses
 * deterministically without a network:
 * - {@link AppRouterProps.initialPath} simulates a deep link (or any route);
 * - {@link AppRouterProps.fetchImpl} substitutes the `fetch` used for both the
 *   directory list and the detail lookup — return 200/404/503/pending to
 *   exercise every state;
 * - {@link AppRouterProps.apiBaseUrl} prefixes the API paths.
 *
 * ## Test hooks (data-testid)
 * - `app-router` — the router root;
 * - `app-home-link` — the header title link back to the directory;
 * - `app-directory-view` — wrapper around the Site_Directory;
 * - `app-detail-view` — wrapper around the detail lifecycle (loading/error/
 *   not-found/success);
 * - `app-qr-view` — wrapper around the Curator QR tool.
 *
 * It reuses the child components' own hooks: `site-directory`, `site-detail`,
 * `language-switcher`, `loading-indicator`, `error-state`(+`error-state-retry`),
 * and `not-found-state`(+`not-found-state-home-link`).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";
import type { DirectoryItem, HeritageSite, Locale } from "@shanxi/shared";
import { SiteDirectory } from "./SiteDirectory.js";
import { SiteDetailPage } from "./SiteDetailPage.js";
import { QrGeneratorTool } from "./QrGeneratorTool.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";
import { ErrorState, LoadingIndicator, NotFoundState } from "./StatusStates.js";

/** The minimal `fetch` shape the router depends on. */
export type FetchImpl = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

/** A parsed view derived from the current path. */
export type ParsedRoute =
  | { kind: "directory"; locale?: Locale }
  | { kind: "detail"; slug: string; locale?: Locale }
  | { kind: "qr"; slug: string; locale?: Locale };

/** The lifecycle of a detail-page Content_API request. */
export type DetailStatus = "loading" | "success" | "not-found" | "error";

/** Localized UI chrome for the router's request-lifecycle states (Req 9.x). */
const ROUTER_STRINGS: Record<Locale, {
  loading: string;
  errorMessage: string;
  retryLabel: string;
  notFoundMessage: string;
  homeLabel: string;
}> = {
  zh: {
    loading: "正在加载名胜古迹…",
    errorMessage: "加载内容时出错了。",
    retryLabel: "重试",
    notFoundMessage: "未找到该名胜古迹。",
    homeLabel: "返回目录",
  },
  en: {
    loading: "Loading heritage site…",
    errorMessage: "Something went wrong while loading this content.",
    retryLabel: "Retry",
    notFoundMessage: "We couldn't find that heritage site.",
    homeLabel: "Back to directory",
  },
};

const DETAIL_ROUTE = /^(?:\/(zh|en))?\/sites\/([a-z0-9-]+)\/?$/;
const QR_ROUTE = /^(?:\/(zh|en))?\/qr\/([a-z0-9-]+)\/?$/;
const DIRECTORY_ROUTE = /^(?:\/(zh|en))?\/?$/;

/**
 * Parse a pathname into a {@link ParsedRoute}.
 *
 * Matches `/{locale?}/sites/:slug`, `/{locale?}/qr/:slug`, and the directory
 * routes (`/`, `/zh`, `/en`). Any unrecognized path falls back to the
 * directory so an unknown URL never dead-ends.
 */
export function parseRoute(path: string): ParsedRoute {
  const detail = DETAIL_ROUTE.exec(path);
  if (detail !== null) {
    const [, locale, slug] = detail;
    return {
      kind: "detail",
      slug: slug as string,
      locale: locale as Locale | undefined,
    };
  }

  const qr = QR_ROUTE.exec(path);
  if (qr !== null) {
    const [, locale, slug] = qr;
    return {
      kind: "qr",
      slug: slug as string,
      locale: locale as Locale | undefined,
    };
  }

  const directory = DIRECTORY_ROUTE.exec(path);
  if (directory !== null) {
    const [, locale] = directory;
    return { kind: "directory", locale: locale as Locale | undefined };
  }

  return { kind: "directory" };
}

/** Props for {@link AppRouter}. */
export interface AppRouterProps {
  /**
   * Prefix applied to Content_API paths (e.g. an API Gateway origin). Defaults
   * to `""`, i.e. same-origin `/api/...` requests. The public read API needs
   * no auth (design security note), so no credentials are attached.
   */
  apiBaseUrl?: string;
  /** Static JSON published by Vite, or the optional external Content_API. */
  contentMode?: "api" | "static";
  /**
   * Media_Store base URL forwarded to the directory cards and the detail page
   * so `MediaRef.key`s resolve to fetchable URLs (Req 5.1).
   */
  mediaBaseUrl?: string;
  /**
   * Origin used to build the canonical detail URL that the Curator QR tool
   * encodes. Defaults to `window.location.origin`.
   */
  siteBaseUrl?: string;
  /**
   * Injectable `fetch`. When omitted the global `fetch` is used. Tests supply
   * this to return 200/404/503/pending deterministically.
   */
  fetchImpl?: FetchImpl;
  /**
   * Initial pathname. When omitted the router reads
   * `window.location.pathname`. Tests pass this to simulate a deep link.
   */
  initialPath?: string;
  /**
   * Fallback active Supported_Language when the route carries no locale prefix.
   * Defaults to Chinese (`"zh"`, Req 9.1).
   */
  initialLocale?: Locale;
}

function readInitialPath(initialPath?: string): string {
  if (initialPath !== undefined) {
    return initialPath;
  }
  return typeof window !== "undefined" ? window.location.pathname : "/";
}

/**
 * The Heritage_Website SPA router. See the module doc for routes, deep-link
 * behavior, injectable data access, and test hooks.
 */
export function AppRouter({
  apiBaseUrl = "",
  contentMode = "api",
  mediaBaseUrl,
  siteBaseUrl,
  fetchImpl,
  initialPath,
  initialLocale = "zh",
}: AppRouterProps) {
  const [path, setPath] = useState<string>(() => readInitialPath(initialPath));

  const route = useMemo(() => parseRoute(path), [path]);

  const [locale, setLocale] = useState<Locale>(() => {
    const initial = parseRoute(readInitialPath(initialPath));
    return initial.locale ?? initialLocale;
  });

  // Stable fetch reference so the detail effect below does not re-run on every
  // render (a fresh inline default would loop with the state updates it makes).
  const doFetch = useMemo<FetchImpl>(
    () => fetchImpl ?? ((input, init) => fetch(input, init)),
    [fetchImpl],
  );

  // Client-side navigation via the History API.
  const navigate = useCallback((to: string) => {
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", to);
    }
    setPath(to);
  }, []);

  // Reflect browser back/forward into the rendered route.
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // A locale carried by the URL takes precedence over the active selection.
  useEffect(() => {
    if (route.locale !== undefined) {
      setLocale(route.locale);
    }
  }, [route.locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = locale === "en" ? "Shanxi | Heritage & Landscapes" : "山西名胜古迹";
  }, [locale]);

  // ----- Detail-page deep-link resolution (Req 2.1, 2.5, 6.5, 10.1) -----

  const slug = route.kind === "detail" ? route.slug : null;
  const [status, setStatus] = useState<DetailStatus>("loading");
  const [site, setSite] = useState<HeritageSite | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (slug === null) {
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setSite(null);

    const url = contentMode === "static" ? `/content/sites/${slug}.json` : `${apiBaseUrl}/api/sites/${slug}`;
    Promise.resolve(doFetch(url))
      .then(async (response) => {
        if (cancelled) {
          return;
        }
        if (response.status === 200) {
          const data = (await response.json()) as HeritageSite;
          if (!cancelled) {
            setSite(data);
            setStatus("success");
          }
          return;
        }
        if (response.status === 404) {
          setStatus("not-found");
          return;
        }
        // 503 and any other non-success status map to the retryable error
        // state (Req 6.4, 6.5).
        setStatus("error");
      })
      .catch(() => {
        // Network failure: treat like a service error with retry (Req 6.5).
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, apiBaseUrl, contentMode, doFetch, retryToken]);

  // ----- Directory data source (injectable) -----

  const fetchSitesList = useCallback(async (): Promise<DirectoryItem[]> => {
    const response = await doFetch(contentMode === "static" ? "/content/sites.json" : `${apiBaseUrl}/api/sites`);
    if (!response.ok) {
      throw new Error(`Failed to load sites: HTTP ${response.status}`);
    }
    return (await response.json()) as DirectoryItem[];
  }, [doFetch, apiBaseUrl, contentMode]);

  // ----- Handlers -----

  const handleRetry = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  const handleNavigateHome = useCallback(() => {
    navigate(`/${locale}`);
  }, [navigate, locale]);

  const handleHomeLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      navigate(`/${locale}`);
    },
    [navigate, locale],
  );

  const handleLocaleChange = (next: Locale) => {
    setLocale(next);
    const suffix = route.kind === "directory" ? "" : `/${route.kind === "qr" ? "qr" : "sites"}/${route.slug}`;
    navigate(`/${next}${suffix}`);
  };

  const handleSelectSite = useCallback(
    (selectedSlug: string) => {
      const prefix = locale === "zh" ? "" : `/${locale}`;
      navigate(`${prefix}/sites/${selectedSlug}`);
    },
    [locale, navigate],
  );

  const resolvedSiteBaseUrl =
    siteBaseUrl ??
    (typeof window !== "undefined" ? window.location.origin : "");

  // Localized chrome for the request-lifecycle states (Req 9.x).
  const chrome = ROUTER_STRINGS[locale] ?? ROUTER_STRINGS.zh;

  return (
    <div className="app-router" data-testid="app-router">
      <header className="app-router__header">
        <h1 className="app-router__title">
          <a
            href={`/${locale}`}
            className="app-router__home-link"
            onClick={handleHomeLinkClick}
            data-testid="app-home-link"
          >
            {locale === "zh" ? "山西名胜古迹" : "Shanxi"}
          </a>
        </h1>
        <LanguageSwitcher value={locale} onChange={handleLocaleChange} />
      </header>

      <main className="app-router__main">
        {route.kind === "directory" && (
          <div className="app-router__directory" data-testid="app-directory-view">
            <SiteDirectory
              fetchSites={fetchSitesList}
              mediaBaseUrl={mediaBaseUrl}
              locale={locale}
              onSelectSite={handleSelectSite}
            />
          </div>
        )}

        {route.kind === "detail" && (
          <div className="app-router__detail" data-testid="app-detail-view">
            {status === "loading" && (
              <LoadingIndicator message={chrome.loading} />
            )}
            {status === "error" && (
              <ErrorState
                message={chrome.errorMessage}
                retryLabel={chrome.retryLabel}
                onRetry={handleRetry}
              />
            )}
            {status === "not-found" && (
              <NotFoundState
                message={chrome.notFoundMessage}
                homeLabel={chrome.homeLabel}
                onNavigateHome={handleNavigateHome}
                homeHref={`/${locale}`}
              />
            )}
            {status === "success" && site !== null && (
              <SiteDetailPage
                site={site}
                locale={locale}
                mediaBaseUrl={mediaBaseUrl}
              />
            )}
          </div>
        )}

        {route.kind === "qr" && (
          <div className="app-router__qr" data-testid="app-qr-view">
            <QrGeneratorTool
              baseUrl={resolvedSiteBaseUrl}
              slug={route.slug}
              locale={locale}
            />
          </div>
        )}
      </main>
    </div>
  );
}
