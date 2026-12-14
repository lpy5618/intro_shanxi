/**
 * Root application shell for the Heritage_Website SPA.
 *
 * Mounts the {@link AppRouter}, which owns client-side routing and deep-link
 * resolution for the Site_Directory, Site_Detail_Page, the Curator QR tool,
 * the language switcher, and the shared loading/error/not-found states.
 *
 * Configuration is read from Vite environment variables with same-origin
 * defaults:
 * - `VITE_API_BASE_URL` prefixes Content_API requests (default `""`, i.e.
 *   same-origin `/api/...`).
 * - `VITE_MEDIA_BASE_URL` is the Media_Store (S3/CDN) base for resolving
 *   `MediaRef.key`s into fetchable URLs (Req 5.1).
 */

import { AppRouter } from "./components/AppRouter.js";

/** Content_API base URL; empty string means same-origin `/api/...`. */
const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "";

/** Media_Store base URL used to resolve media keys into fetchable URLs. */
const MEDIA_BASE_URL: string = import.meta.env.VITE_MEDIA_BASE_URL ?? "";

export function App() {
  return (
    <AppRouter
      initialLocale="en"
      apiBaseUrl={API_BASE_URL}
      contentMode={API_BASE_URL ? "api" : "static"}
      mediaBaseUrl={MEDIA_BASE_URL === "" ? "/" : MEDIA_BASE_URL}
    />
  );
}
