/**
 * SiteDetailPage — renders the full content of a single Heritage_Site on its
 * Site_Detail_Page (design "Frontend Components" → `SiteDetailPage`, Req 2.1,
 * 2.2).
 *
 * When a Visitor opens a Site_Detail_Page URL (typically via a scanned QR
 * code), this component presents the site's full content: its name,
 * description, historical background (history), location, and an image gallery
 * (Req 2.2). Localized text fields are resolved for the selected language with
 * fallback to Chinese via `localize.resolveField` / `resolveText`
 * (@shanxi/shared, Req 9.x); the locale defaults to `"zh"` (Req 9.1).
 *
 * Media rendering is delegated to the sibling components:
 * - image references (`type === "image"`) render through {@link MediaImage},
 *   which handles loading/fallback placeholders and lazy loading (Req 5.1–5.3,
 *   10.3);
 * - audio/video references render through {@link MediaPlayer}, which provides
 *   playback controls (Req 5.4).
 *
 * ## Test hooks (data-testid) — for Property 3 (task 8.5)
 * The rendered page exposes stable hooks so a downstream property test can
 * assert rendering completeness (name, description, history, location, and the
 * image gallery):
 * - `site-detail` — the page container;
 * - `site-detail-name` — the site name heading;
 * - `site-detail-description` — the description block;
 * - `site-detail-history` — the historical-background block;
 * - `site-detail-location` — the location block (coordinates + optional place
 *   name);
 * - `site-detail-gallery` — the image gallery container. It is ALWAYS rendered
 *   (even with zero images) so the page structure is stable regardless of how
 *   many image references a site carries.
 *
 * Each gallery image uses a distinct `testId` of the form
 * `site-detail-gallery-image-{index}` so individual assets can be targeted.
 */

import { useState } from "react";
import type { HeritageSite, Locale } from "@shanxi/shared";
import { resolveField, resolveText, heritagePhotos } from "@shanxi/shared";
import { heritageGuides } from "../content/heritageGuides.js";
import { wukongSites, wukongKindLabels } from "../content/wukongSites.js";
import { MediaImage } from "./MediaImage.js";
import { MediaPlayer } from "./MediaPlayer.js";
import { mediaUrl } from "./mediaUrl.js";
import { ImageLightbox, type LightboxImage } from "./ImageLightbox.js";
import { SiteVideo } from "./SiteVideo.js";
import { WukongVideo } from "./WukongVideo.js";
import { wukongGameVideos } from "../content/wukongGameVideos.js";
import { heritageVideos } from "../content/heritageVideos.js";
import { Play } from "lucide-react";

/** Props for {@link SiteDetailPage}. */
export interface SiteDetailPageProps {
  /** The full Heritage_Site record to render (Req 2.1, 2.2). */
  site: HeritageSite;
  /**
   * The selected Supported_Language. Defaults to Chinese (`"zh"`, Req 9.1);
   * localized fields fall back to `zh` when the selected language is absent.
   */
  locale?: Locale;
  /**
   * The Media_Store base URL (CDN origin + optional path) used to derive image
   * and playback source URLs from each `MediaRef.key` (Req 5.1). When omitted,
   * media components fall back to the bare key.
   */
  mediaBaseUrl?: string;
}

/**
 * Render the Site_Detail_Page for a single Heritage_Site.
 *
 * Presents the localized name, description, historical background, and
 * location, followed by an image gallery and any audio/video playback
 * controls. See the module doc for the exposed `data-testid` hooks.
 */
/** Localized section labels for the detail page (Req 9.x). */
const DETAIL_LABELS: Record<Locale, {
  overview: string;
  description: string;
  history: string;
  location: string;
  gallery: string;
  coordinates: string;
}> = {
  zh: {
    overview: "一眼看山西",
    description: "简介",
    history: "历史沿革",
    location: "位置",
    gallery: "图集",
    coordinates: "坐标",
  },
  en: {
    overview: "At a glance",
    description: "Description",
    history: "Historical background",
    location: "Location",
    gallery: "Gallery",
    coordinates: "Coordinates",
  },
};

export function SiteDetailPage({
  site,
  locale = "zh",
  mediaBaseUrl,
}: SiteDetailPageProps) {
  const labels = DETAIL_LABELS[locale] ?? DETAIL_LABELS.zh;
  const name = resolveField(site, "name", locale);
  const description = resolveField(site, "description", locale);
  const history = resolveField(site, "history", locale);

  const { lat, lng, placeName } = site.location;
  const resolvedPlaceName =
    placeName !== undefined ? resolveText(placeName, locale) : undefined;

  const guide = heritageGuides[site.slug];
  const gameReference = wukongSites[site.slug];
  const images = site.media.filter((ref) => ref.type === "image");
  const playable = site.media.filter(
    (ref) => ref.type === "audio" || ref.type === "video",
  );
  const heroImage = images[0];
  const photoBaseUrl = images.length > 0 && images.every((image) =>
    heritagePhotos[site.slug]?.some((photo) => photo.key === image.key),
  ) ? "/" : mediaBaseUrl;

  // Lightbox state: the index of the gallery image being viewed full-size, or
  // null when the viewer is closed.
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lightboxImages: LightboxImage[] = images.map((ref) => ({
    src: mediaUrl(photoBaseUrl ?? "", ref.key),
    alt: ref.alt !== undefined ? resolveText(ref.alt, locale) : name,
  }));

  const renderPhoto = (index: number, featured = false) => {
    const ref = images[index];
    if (!ref) return null;
    return (
      <figure className={featured ? "site-story__figure" : "site-detail__photo"}>
        <button
          type="button"
          className="site-detail__gallery-item"
          aria-label={locale === "zh" ? `放大${name}照片 ${index + 1}` : `Enlarge ${name} photograph ${index + 1}`}
          onClick={() => setLightboxIndex(index)}
          data-testid={featured ? `site-story-photo-${index}` : `site-detail-gallery-item-${index}`}
        >
          <MediaImage
            mediaKey={ref.key}
            baseUrl={photoBaseUrl}
            alt={ref.alt !== undefined ? resolveText(ref.alt, locale) : name}
            testId={featured ? `site-story-image-${index}` : `site-detail-gallery-image-${index}`}
          />
        </button>
        <figcaption>
          <span>{ref.alt !== undefined ? resolveText(ref.alt, locale) : name}</span>
          {ref.credit && (
            <a href={ref.credit.sourceUrl} target="_blank" rel="noreferrer">
              {ref.credit.author} · {ref.credit.license}
            </a>
          )}
        </figcaption>
      </figure>
    );
  };

  return (
    <article className="site-detail" data-testid="site-detail">
      <header className="site-detail__hero">
        {heroImage !== undefined && (
          <div className="site-detail__hero-media">
            <MediaImage
              mediaKey={heroImage.key}
              baseUrl={photoBaseUrl}
              alt={heroImage.alt !== undefined ? resolveText(heroImage.alt, locale) : name}
              lazy={false}
              testId="site-detail-hero-image"
            />
          </div>
        )}
        <div className="site-detail__hero-copy">
          <p className="site-detail__kicker">{labels.overview}</p>
          <h1 className="site-detail__name" data-testid="site-detail-name">
            {name}
          </h1>
          <p className="site-detail__summary">{resolveField(site, "summary", locale)}</p>
          {guide && (
            <p className="site-detail__reading">
              {locale === "zh" ? "图文阅读约 5 分钟" : "About 5 minutes to explore"}
              <span aria-hidden="true"> · </span>
              {images.length} {locale === "zh" ? "张图片" : "images"}
            </p>
          )}
          {heritageVideos[site.slug] && <a className="site-detail__video-link" href="#site-video"><Play size={16} aria-hidden="true" />{locale === "zh" ? "观看景点视频" : "Watch this place"}</a>}
          {(gameReference || wukongGameVideos[site.slug]) && <a className="site-detail__video-link" href="#wukong-video"><Play size={16} aria-hidden="true" />{locale === "zh" ? "游戏与现实" : "Wukong & reality"}</a>}
          <dl className="site-detail__facts">
            {resolvedPlaceName !== undefined && resolvedPlaceName !== "" && (
              <div>
                <dt>{labels.location}</dt>
                <dd>{resolvedPlaceName}</dd>
              </div>
            )}
            <div>
              <dt>{labels.coordinates}</dt>
              <dd>{lat}, {lng}</dd>
            </div>
          </dl>
        </div>
      </header>

      <h2 className="site-detail__label">{labels.description}</h2>
      <section
        className="site-detail__description"
        aria-label={labels.description}
        data-testid="site-detail-description"
      >
        {description}
      </section>

      <h2 className="site-detail__label">{labels.history}</h2>
      <section
        className="site-detail__history"
        aria-label={labels.history}
        data-testid="site-detail-history"
      >
        {history}
      </section>

      {gameReference && <aside className="wukong-reference" data-testid="wukong-reference">
        <div><p className="site-detail__kicker">BLACK MYTH: WUKONG</p><h2>{resolveText(wukongKindLabels[gameReference.kind], locale)}</h2></div>
        <div>{locale === "en" && <p>Black Myth: Wukong is a modern fantasy action game inspired by Chinese stories and art. Its connections below are an extra perspective; you do not need to have played it to appreciate this place.</p>}<p>{resolveText(gameReference.text, locale)}</p><a href={gameReference.source} target="_blank" rel="noreferrer">{locale === "zh" ? "关联资料 ↗" : "Reference source ↗"}</a></div>
      </aside>}
      <WukongVideo slug={site.slug} locale={locale} poster={heroImage} mediaBaseUrl={photoBaseUrl} />
      {guide && (
        <div className="site-story" data-testid="site-story">
          <div className="site-story__intro">
            <p className="site-detail__kicker">{locale === "zh" ? "走近这处风景" : "A closer look"}</p>
            <h2>{resolveText(guide.theme, locale)}</h2>
          </div>
          <nav className="site-story__contents" aria-label={locale === "zh" ? "本页看点" : "Story chapters"}>
            {guide.chapters.map((item, index) => (
              <a key={index} href={`#story-${index + 1}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {resolveText(item.title, locale)}
              </a>
            ))}
          </nav>
          {guide.chapters.map((item, index) => (
            <section
              key={index}
              id={`story-${index + 1}`}
              className={`site-story__chapter${images[index + 1] ? " site-story__chapter--illustrated" : ""}`}
            >
              {renderPhoto(index + 1, true)}
              <div className="site-story__copy">
                <span className="site-story__number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{resolveText(item.title, locale)}</h3>
                <p>{resolveText(item.body, locale)}</p>
              </div>
            </section>
          ))}
          <aside className="site-story__takeaway">
            <p>{resolveText(guide.takeaway, locale)}</p>
          </aside>
          <div className="site-story__sources">
            <span>{locale === "zh" ? "延伸阅读" : "Further reading"}</span>
            {guide.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
            ))}
          </div>
        </div>
      )}

      <SiteVideo slug={site.slug} locale={locale} poster={heroImage} mediaBaseUrl={photoBaseUrl} />

      <h2 className="site-detail__label">{labels.location}</h2>
      <section
        className="site-detail__location"
        aria-label={labels.location}
        data-testid="site-detail-location"
      >
        {resolvedPlaceName !== undefined && resolvedPlaceName !== "" && (
          <span className="site-detail__place-name" data-testid="site-detail-place-name">
            {resolvedPlaceName}
          </span>
        )}
        <span
          className="site-detail__coordinates"
          data-testid="site-detail-coordinates"
          data-lat={lat}
          data-lng={lng}
        >
          {lat}, {lng}
        </span>
      </section>

      {images.length > 0 && (
        <h2 className="site-detail__label">{labels.gallery}</h2>
      )}
      <section
        className="site-detail__gallery"
        aria-label={labels.gallery}
        data-testid="site-detail-gallery"
      >
        {images.map((ref, index) => <div key={`${ref.key}-${index}`}>{renderPhoto(index)}</div>)}
      </section>

      {playable.length > 0 && (
        <MediaPlayer media={playable} baseUrl={mediaBaseUrl} locale={locale} />
      )}

      <ImageLightbox
        images={lightboxImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </article>
  );
}
