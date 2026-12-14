/**
 * SiteCard — a single entry in the Site_Directory (design "SiteCard").
 *
 * Renders the name, a representative thumbnail image, and a short summary for a
 * published Heritage_Site (Req 1.2), and provides selection that navigates to
 * the Site_Detail_Page for that site (Req 1.3).
 *
 * Data shape: the card is driven by a {@link DirectoryItem} (the Content_API
 * list projection). Its localized `name`/`summary` are resolved for the given
 * {@link SiteCardProps.locale} (default `"zh"`, Req 9.1) via `resolveText`.
 *
 * Thumbnail: derived from `item.thumbnailKey` + {@link SiteCardProps.mediaBaseUrl}
 * and rendered through {@link MediaImage}, which supplies the loading and
 * failure placeholders (Req 5.x). When `thumbnailKey` is `null` no image is
 * rendered — the thumbnail slot degrades gracefully to empty.
 *
 * Navigation (Req 1.3): the whole card is a single interactive anchor to
 * `/sites/{slug}` with an accessible name equal to the resolved site name. This
 * keeps navigation testable without coupling to the router (added in task 9.2):
 * - callers may pass {@link SiteCardProps.onSelect}; when present it is invoked
 *   with the site's `slug` on activation and the anchor's default navigation is
 *   suppressed so a client-side router can take over;
 * - when `onSelect` is omitted the anchor's `href` drives navigation.
 *
 * Test hooks (data-testid): `site-card` (root anchor), `site-card-name`,
 * `site-card-summary`, and `site-card-thumbnail` (thumbnail slot; contains a
 * {@link MediaImage} when a thumbnail exists).
 */

import type { MouseEvent } from "react";
import type { DirectoryItem, Locale } from "@shanxi/shared";
import { resolveText } from "@shanxi/shared";
import { MediaImage } from "./MediaImage.js";
import { wukongSites, wukongKindLabels } from "../content/wukongSites.js";

/** Props for {@link SiteCard}. */
export interface SiteCardProps {
  /** The Site_Directory projection to render (Req 1.2). */
  item: DirectoryItem;
  /**
   * The Media_Store base URL used to derive the thumbnail source from
   * `item.thumbnailKey` (passed through to {@link MediaImage}). When omitted,
   * the thumbnail key is used as-is by {@link MediaImage}.
   */
  mediaBaseUrl?: string;
  /**
   * The selected Supported_Language used to resolve `name`/`summary`.
   * Defaults to `"zh"` (the default language, Req 9.1).
   */
  locale?: Locale;
  /**
   * Optional selection callback (Req 1.3). When provided it is called with the
   * site's `slug` on activation and the anchor's default navigation is
   * prevented so a client-side router can handle the transition.
   */
  onSelect?: (slug: string) => void;
  /** Optional class applied to the root anchor. */
  className?: string;
  /** Test-id for the root anchor. Defaults to `"site-card"`. */
  testId?: string;
}

/**
 * Render one Site_Directory card. See the module doc for the full contract.
 */
export function SiteCard({
  item,
  mediaBaseUrl,
  locale = "zh",
  onSelect,
  className,
  testId = "site-card",
}: SiteCardProps) {
  const name = resolveText(item.name, locale);
  const summary = resolveText(item.summary, locale);
  const href = `/sites/${item.slug}`;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (onSelect) {
      // Let a client-side router (task 9.2) own the transition when a handler
      // is supplied; fall back to the anchor href otherwise.
      event.preventDefault();
      onSelect(item.slug);
    }
  };

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      aria-label={name}
      data-testid={testId}
      data-slug={item.slug}
    >
      <span className="site-card__thumbnail" data-testid={`${testId}-thumbnail`}>
        {item.thumbnailKey !== null && (
          <MediaImage
            mediaKey={item.thumbnailKey}
            baseUrl={mediaBaseUrl}
            alt={name}
            testId={`${testId}-media`}
          />
        )}
      </span>
      {wukongSites[item.slug] && <span className="site-card__wukong" data-testid="site-card-wukong">{locale === "zh" ? "悟空 · " : "Wukong · "}{resolveText(wukongKindLabels[wukongSites[item.slug].kind], locale)}</span>}
      <span className="site-card__name" data-testid={`${testId}-name`}>
        {name}
      </span>
      <span className="site-card__summary" data-testid={`${testId}-summary`}>
        {summary}
      </span>
    </a>
  );
}
