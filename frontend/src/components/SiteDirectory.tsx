/**
 * SiteDirectory — the Site_Directory view (design "Frontend Components" →
 * `SiteDirectory`, Req 1.1, 1.4, 8.1–8.4).
 *
 * Fetches the list of published Heritage_Site entries from the Content_API
 * (`GET /api/sites`, returning {@link DirectoryItem}[]), renders each as a
 * {@link SiteCard} (Req 1.1), and hosts the search field and category filter
 * that drive `search.filterSites` (Req 8.1, 8.2). It also renders the two
 * empty states:
 *  - when no published sites exist at all, a "no heritage sites available"
 *    message is shown and the list elements are omitted (Req 1.4);
 *  - when an active search/filter yields zero results (but sites exist), a
 *    "no matching sites found" message is shown (Req 8.3);
 *  - when the query is cleared and no category is selected, the full set is
 *    shown again (Req 8.4).
 *
 * ## Data source (injectable for testing)
 * The data source is injectable so tests never touch the network:
 *  - pass `sites` to render a controlled, already-fetched list; OR
 *  - pass `fetchSites` to supply a custom async loader; OR
 *  - omit both and the component defaults to `fetch("/api/sites")`.
 *
 * ## Test hooks (data-testid)
 * - `site-directory` — the view container;
 * - `site-directory-loading` — the (minimal, local) loading indicator shown
 *   while the fetch is in flight (the shared `LoadingIndicator` from task 9.1
 *   is intentionally NOT imported here to avoid coupling);
 * - `site-directory-search` — the search text input (Req 8.1);
 * - `site-directory-category` — the category `<select>` (Req 8.2);
 * - `site-directory-list` — the list container holding the `SiteCard`s;
 * - `site-directory-empty` — the "no heritage sites available" message (Req 1.4);
 * - `site-directory-no-matches` — the "no matching sites found" message (Req 8.3).
 */

import { useEffect, useMemo, useState } from "react";
import type { DirectoryItem, Locale, LocalizedText } from "@shanxi/shared";
import { filterSites, resolveText } from "@shanxi/shared";
import { SiteCard } from "./SiteCard.js";
import { MediaImage } from "./MediaImage.js";
import { wukongSites, wukongRouteSource } from "../content/wukongSites.js";
import { ShanxiPrimer } from "./ShanxiPrimer.js";

/** The Content_API list endpoint that backs the Site_Directory. */
const SITES_ENDPOINT = "/api/sites";

/**
 * Localized UI chrome strings for the Site_Directory (Req 9.1–9.3). Content
 * text is localized per-field via `resolveText`; these cover the surrounding
 * controls and status messages so the whole view follows the active language.
 */
const UI_STRINGS: Record<Locale, {
  eyebrow: string;
  title: string;
  intro: string;
  statSites: string;
  statCategories: string;
  statRoute: string;
  heroGalleryLabel: string;
  searchPlaceholder: string;
  searchLabel: string;
  categoryLabel: string;
  allCategories: string;
  loading: string;
  empty: string;
  noMatches: string;
}> = {
  zh: {
    eyebrow: "给同事的一次山西行前导览",
    title: "山西名胜古迹",
    intro: "从云冈的石壁到平遥的街巷，从唐代屋檐到满堂彩塑。这是我的家乡，也是真实的山西。",
    statSites: "处精选",
    statCategories: "类主题",
    statRoute: "晋北到晋南",
    heroGalleryLabel: "山西名胜图片预览",
    searchPlaceholder: "搜索名胜古迹",
    searchLabel: "搜索名胜古迹",
    categoryLabel: "按类别筛选",
    allCategories: "全部类别",
    loading: "正在加载名胜古迹…",
    empty: "暂无可浏览的名胜古迹。",
    noMatches: "未找到匹配的名胜古迹。",
  },
  en: {
    eyebrow: "A hometown guide for colleagues",
    title: "Shanxi",
    intro: "My home province in northern China. Discover temples carved into cliffs, centuries-old wooden halls, vivid sculpture and the streets of merchant towns.",
    statSites: "featured sites",
    statCategories: "themes",
    statRoute: "north to south",
    heroGalleryLabel: "Preview images of Shanxi heritage sites",
    searchPlaceholder: "Search heritage sites",
    searchLabel: "Search heritage sites",
    categoryLabel: "Filter by category",
    allCategories: "All categories",
    loading: "Loading heritage sites…",
    empty: "No heritage sites are currently available.",
    noMatches: "No matching sites found.",
  },
};

/** Localized display labels for the seed's category codes (Req 9.x). */
const CATEGORY_LABELS: Record<string, LocalizedText> = {
  grotto: { zh: "石窟", en: "Grotto" },
  "ancient-town": { zh: "古城", en: "Ancient town" },
  "sacred-mountain": { zh: "名山", en: "Sacred mountain" },
  temple: { zh: "寺庙", en: "Temple" },
  pagoda: { zh: "古塔", en: "Pagoda" },
  tower: { zh: "楼阁", en: "Tower" },
  residence: { zh: "民居大院", en: "Historic residence" },
};

/** Resolve a category code to its localized label, falling back to the code. */
function categoryLabel(category: string, locale: Locale): string {
  const label = CATEGORY_LABELS[category];
  if (label === undefined) {
    return category;
  }
  return resolveText(label, locale);
}

/** Props for {@link SiteDirectory}. */
export interface SiteDirectoryProps {
  /**
   * Controlled list of already-fetched published sites. When provided, the
   * component renders these directly and performs no fetch. Useful for tests
   * and for callers that own data loading.
   */
  sites?: DirectoryItem[];
  /**
   * Custom async loader for the published sites. When provided (and `sites`
   * is not), it is used instead of the default `fetch("/api/sites")`. Lets
   * tests supply data without a real network call.
   */
  fetchSites?: () => Promise<DirectoryItem[]>;
  /**
   * The Media_Store base URL used to derive card thumbnails from
   * `thumbnailKey`; passed through to each {@link SiteCard}.
   */
  mediaBaseUrl?: string;
  /**
   * The selected Supported_Language used to resolve card text. Defaults to
   * `"zh"` (the default language, Req 9.1).
   */
  locale?: Locale;
  /**
   * Optional selection callback (Req 1.3). Forwarded to each {@link SiteCard}
   * as `onSelect`; invoked with the selected site's `slug`.
   */
  onSelectSite?: (slug: string) => void;
}

/** Default loader: fetch published directory items from the Content_API. */
async function defaultFetchSites(): Promise<DirectoryItem[]> {
  const response = await fetch(SITES_ENDPOINT);
  if (!response.ok) {
    throw new Error(`Failed to load sites: HTTP ${response.status}`);
  }
  return (await response.json()) as DirectoryItem[];
}

/**
 * Render the Site_Directory: search + category controls over a filtered list
 * of {@link SiteCard}s, with the empty and no-match states. See the module doc
 * for the data-source options and exposed `data-testid` hooks.
 */
export function SiteDirectory({
  sites,
  fetchSites,
  mediaBaseUrl,
  locale = "zh",
  onSelectSite,
}: SiteDirectoryProps) {
  // When a controlled `sites` list is supplied we skip loading entirely.
  const controlled = sites !== undefined;

  const [loadedSites, setLoadedSites] = useState<DirectoryItem[]>(sites ?? []);
  const [loading, setLoading] = useState<boolean>(!controlled);
  const [query, setQuery] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [topic, setTopic] = useState<"all" | "wukong">("all");

  useEffect(() => {
    if (controlled) {
      // Keep the rendered list in sync with a changing controlled prop.
      setLoadedSites(sites);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = fetchSites ?? defaultFetchSites;
    setLoading(true);
    load()
      .then((result) => {
        if (!cancelled) {
          setLoadedSites(result);
        }
      })
      .catch(() => {
        // Directory-level error handling (ErrorState/retry) is task 9.x; here
        // we degrade to an empty list so the empty-state message renders.
        if (!cancelled) {
          setLoadedSites([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // `sites` is only read on the controlled path (handled above); the loader
    // identity and controlled flag are the meaningful dependencies here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled, fetchSites, sites]);

  // Category options derived from the fetched sites (Req 8.2), de-duplicated
  // and sorted for a stable control.
  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const site of loadedSites) {
      if (site.category !== "") {
        unique.add(site.category);
      }
    }
    return Array.from(unique).sort();
  }, [loadedSites]);

  // Apply search + category filtering (Req 8.1, 8.2, 8.4).
  const visibleSites = useMemo(
    () => {
      const gameSearch = /^(悟空|黑神话|黑神话[：:]?悟空|wukong|black myth(?::? wukong)?)$/i.test(query.trim());
      const order = Object.keys(wukongSites);
      const pool = topic === "wukong" || gameSearch
        ? loadedSites.filter(site => Boolean(wukongSites[site.slug])).sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
        : loadedSites;
      return filterSites(pool, gameSearch ? "" : query, category);
    },
    [loadedSites, query, category, topic],
  );

  const hasAnySites = loadedSites.length > 0;
  const hasMatches = visibleSites.length > 0;

  const t = UI_STRINGS[locale] ?? UI_STRINGS.zh;
  const heroSite = loadedSites.find(site => site.slug === "yungang-grottoes") ?? loadedSites.find(site => site.thumbnailKey !== null);
  const gameCount = loadedSites.filter(site => Boolean(wukongSites[site.slug])).length;

  return (
    <section className="site-directory" data-testid="site-directory">
      {loading && (
        <p
          className="site-directory__loading"
          role="status"
          data-testid="site-directory-loading"
        >
          {t.loading}
        </p>
      )}

      {!loading && (
        <>
          {hasAnySites && (
            <div className="site-directory__hero">
              {heroSite?.thumbnailKey && <div className="site-directory__hero-backdrop"><MediaImage mediaKey={heroSite.thumbnailKey} baseUrl={mediaBaseUrl} alt={resolveText(heroSite.name, locale)} lazy={false} testId="site-directory-hero-photo" /></div>}
              <div className="site-directory__hero-copy">
                <p className="site-directory__eyebrow">{t.eyebrow}</p>
                <h2 className="site-directory__title">{t.title}</h2>
                <p className="site-directory__intro">{t.intro}</p>
                <dl className="site-directory__stats">
                  <div>
                    <dt>{loadedSites.length}</dt>
                    <dd>{t.statSites}</dd>
                  </div>
                  <div>
                    <dt>{categories.length}</dt>
                    <dd>{t.statCategories}</dd>
                  </div>
                  <div>
                    <dt>{gameCount}</dt>
                    <dd>{locale === "zh" ? "悟空关联名胜" : "Wukong connections"}</dd>
                  </div>
                </dl>
              </div>

              {heroSite && <a className="site-directory__hero-caption" href={`/sites/${heroSite.slug}`} onClick={event => { if (onSelectSite) { event.preventDefault(); onSelectSite(heroSite.slug); } }}>{resolveText(heroSite.name, locale)} ↗</a>}
            </div>
          )}

          {hasAnySites && <ShanxiPrimer locale={locale} />}
          {hasAnySites && <div className="heritage-collection">
            <div className="heritage-collection__heading">
              <div><p className="site-detail__kicker">{locale === "zh" ? "山西 · 古建与山河" : "SHANXI · HERITAGE & LANDSCAPE"}</p><h2>{topic === "wukong" ? (locale === "zh" ? "跟着悟空看山西" : "Shanxi through Wukong") : (locale === "zh" ? "值得慢慢看的地方" : "Places worth a closer look")}</h2></div>
              <div className="heritage-topics" role="group" aria-label={locale === "zh" ? "名胜专题" : "Heritage collection"}>
                <button type="button" aria-pressed={topic === "all"} onClick={() => setTopic("all")}>{locale === "zh" ? "全部名胜" : "All sites"}</button>
                <button type="button" aria-pressed={topic === "wukong"} onClick={() => setTopic("wukong")} data-testid="wukong-filter">{locale === "zh" ? "悟空专题" : "Wukong collection"}<span>{gameCount}</span></button>
              </div>
            </div>
            {topic === "wukong" && <div className="wukong-collection__intro" data-testid="wukong-collection-intro">
              <p>{locale === "zh" ? "从游戏走向真实古迹：看小西天的悬塑、玉皇庙的星宿、铁佛寺的护法，再走进唐、五代与辽金的屋檐下。这里分别标注现实采集、造像灵感和官方主题线路，不把游戏剧情当作古迹历史。" : "From the game to real heritage: Xiaoxitian's suspended sculpture, Fucheng's stellar deities and Tiefo's guardians, then Tang and Liao–Jin halls. Labels distinguish real-world references, sculptural inspiration and official route stops."}</p>
              <a href={wukongRouteSource} target="_blank" rel="noreferrer">{locale === "zh" ? "官方主题线路来源 ↗" : "Official route source ↗"}</a>
            </div>}
          </div>}
          <div className="site-directory__controls">
            <input
              type="search"
              className="site-directory__search"
              placeholder={t.searchPlaceholder}
              aria-label={t.searchLabel}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              data-testid="site-directory-search"
            />
            <select
              className="site-directory__category"
              aria-label={t.categoryLabel}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              data-testid="site-directory-category"
            >
              <option value="">{t.allCategories}</option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {categoryLabel(value, locale)}
                </option>
              ))}
            </select>
          </div>

          {/* Req 1.4: no published sites at all — show the message and OMIT
              the list elements entirely. */}
          {!hasAnySites && (
            <p
              className="site-directory__empty"
              data-testid="site-directory-empty"
            >
              {t.empty}
            </p>
          )}

          {/* Req 8.3: sites exist but the active search/filter matches none. */}
          {hasAnySites && !hasMatches && (
            <p
              className="site-directory__no-matches"
              data-testid="site-directory-no-matches"
            >
              {t.noMatches}
            </p>
          )}

          {/* Req 1.1 / 8.4: render the (filtered) list when there are matches. */}
          {hasAnySites && hasMatches && (
            <ul className="site-directory__list" data-testid="site-directory-list">
              {visibleSites.map((item) => (
                <li key={item.slug} className="site-directory__item">
                  <SiteCard
                    item={item}
                    mediaBaseUrl={mediaBaseUrl}
                    locale={locale}
                    onSelect={onSelectSite}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
