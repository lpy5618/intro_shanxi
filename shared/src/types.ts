/**
 * Shared domain types for the Shanxi Heritage Website.
 *
 * These types are defined exactly as specified in the design document's
 * "Data Models" section and are shared across the frontend (Heritage_Website),
 * the backend (Content_API), and pure logic modules.
 */

/**
 * A language in which Heritage_Site content can be presented.
 * Chinese ("zh") is the default; English ("en") is the alternate. (Req 9.1)
 */
export type Locale = "zh" | "en";

/**
 * Localized text carrying all Supported_Languages inside a single document.
 * `zh` is always present (default language, Req 9.1); `en` is optional and its
 * absence triggers fallback to `zh` (Req 9.3).
 */
export interface LocalizedText {
  zh: string;
  en?: string;
}

/**
 * Geographic coordinates for a Heritage_Site, with an optional localized
 * place name.
 */
export interface GeoLocation {
  /** Latitude in the range -90..90. */
  lat: number;
  /** Longitude in the range -180..180. */
  lng: number;
  placeName?: LocalizedText;
}

/**
 * A reference to a media asset stored in the Media_Store (Amazon S3).
 */
export interface MediaRef {
  /** S3 object key in the Media_Store. */
  key: string;
  type: "image" | "audio" | "video";
  alt?: LocalizedText;
  /** One image is flagged for the directory thumbnail. */
  isThumbnail?: boolean;
  /** Attribution for photographs licensed by an external contributor. */
  credit?: {
    author: string;
    license: string;
    sourceUrl: string;
    title: string;
  };
}

/**
 * A single historical or scenic site in Shanxi Province, stored as one
 * structured content record (one MongoDB document per Heritage_Site).
 */
export interface HeritageSite {
  /** Mongo internal id (never exposed in URLs). */
  _id: string;
  /** Stable, URL-safe, unique identifier (Req 2.3). */
  slug: string;
  /** Site name (Req 7.1). */
  name: LocalizedText;
  /** Short text for the directory card (Req 1.2). */
  summary: LocalizedText;
  /** Full description (Req 2.2, 7.1). */
  description: LocalizedText;
  /** Historical background (Req 2.2, 7.1). */
  history: LocalizedText;
  /** Location coordinates (Req 7.1). */
  location: GeoLocation;
  /** Category used for filtering (Req 8.2). */
  category: string;
  /** References into the Media_Store (Req 5.1, 7.1). */
  media: MediaRef[];
  /** Controls directory + detail visibility (Req 7.2, 7.3). */
  published: boolean;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-update timestamp. */
  updatedAt: string;
}

/**
 * A projection of a Heritage_Site used as an item in the Content_API list
 * response that backs the Site_Directory.
 */
export interface DirectoryItem {
  slug: string;
  name: LocalizedText;
  summary: LocalizedText;
  /** Resolved from media where `isThumbnail === true`; null when none exists. */
  thumbnailKey: string | null;
  category: string;
}
