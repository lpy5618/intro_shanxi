/**
 * StatusStates — the shared Content_API request-lifecycle UI states for the
 * Heritage_Website (design "Frontend Components" → `LoadingIndicator`,
 * `ErrorState`, `NotFoundState`; Error Handling table; Req 10.1, 6.5, 2.4).
 *
 * These three presentational components cover the states a Content_API request
 * can be in from the Visitor's perspective. `AppRouter` (task 9.2) wires them:
 * - while a request is in progress (including the timeout window) it renders
 *   {@link LoadingIndicator} (Req 10.1);
 * - on an HTTP 503 or a network failure it renders {@link ErrorState} with a
 *   retry action that re-issues the request (Req 6.5);
 * - on an HTTP 404 it renders {@link NotFoundState} with a link back to the
 *   Site_Directory (Req 2.4).
 *
 * All three are pure/presentational: they own no fetch state. The retry
 * behavior and navigation targets are supplied by the caller so the router (or
 * a test) controls what "retry" and "home" mean.
 *
 * ## Test hooks (data-testid) / roles
 * - {@link LoadingIndicator}: container `loading-indicator`, `role="status"`
 *   with `aria-live="polite"` and `aria-busy="true"`.
 * - {@link ErrorState}: container `error-state` (`role="alert"`), retry button
 *   `error-state-retry`.
 * - {@link NotFoundState}: container `not-found-state` (`role="alert"`), home
 *   link anchor `not-found-state-home-link`.
 */

import type { MouseEvent } from "react";

/** `data-testid` for the {@link LoadingIndicator} container. */
export const LOADING_INDICATOR_TESTID = "loading-indicator";

/** `data-testid` for the {@link ErrorState} container. */
export const ERROR_STATE_TESTID = "error-state";

/** `data-testid` for the {@link ErrorState} retry button. */
export const ERROR_STATE_RETRY_TESTID = "error-state-retry";

/** `data-testid` for the {@link NotFoundState} container. */
export const NOT_FOUND_STATE_TESTID = "not-found-state";

/** `data-testid` for the {@link NotFoundState} home link. */
export const NOT_FOUND_STATE_HOME_LINK_TESTID = "not-found-state-home-link";

/** Props for {@link LoadingIndicator}. */
export interface LoadingIndicatorProps {
  /**
   * Optional accessible label / visible message describing what is loading.
   * Defaults to a generic loading message. Shown while any Content_API request
   * is in progress, including the timeout window (Req 10.1).
   */
  message?: string;
  /** Optional class applied to the root element. */
  className?: string;
}

/**
 * Accessible busy indicator shown while a Content_API request is in progress
 * (Req 10.1).
 *
 * Renders a `role="status"` live region (`aria-live="polite"`,
 * `aria-busy="true"`) so assistive technology announces the loading state
 * without stealing focus.
 */
export function LoadingIndicator({
  message = "Loading…",
  className,
}: LoadingIndicatorProps) {
  return (
    <div
      className={className ?? "loading-indicator"}
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid={LOADING_INDICATOR_TESTID}
    >
      <span className="loading-indicator__spinner" aria-hidden="true" />
      <span className="loading-indicator__message">{message}</span>
    </div>
  );
}

/** Props for {@link ErrorState}. */
export interface ErrorStateProps {
  /**
   * Optional error message to display. Defaults to a generic, non-technical
   * message. Backend error details are never surfaced verbatim to Visitors.
   */
  message?: string;
  /**
   * Called when the Visitor activates retry. `AppRouter` supplies a handler
   * that re-issues the failed Content_API request (Req 6.5).
   */
  onRetry: () => void;
  /** Optional label for the retry button. Defaults to `"Retry"`. */
  retryLabel?: string;
  /** Optional class applied to the root element. */
  className?: string;
}

/**
 * Error state rendered on an HTTP 503 or a network failure (Req 6.4, 6.5).
 *
 * Presents a message and a retry button (`error-state-retry`) that invokes
 * {@link ErrorStateProps.onRetry} to re-issue the request. The container uses
 * `role="alert"` so the failure is announced.
 */
export function ErrorState({
  message = "Something went wrong while loading this content.",
  onRetry,
  retryLabel = "Retry",
  className,
}: ErrorStateProps) {
  return (
    <div
      className={className ?? "error-state"}
      role="alert"
      data-testid={ERROR_STATE_TESTID}
    >
      <p className="error-state__message">{message}</p>
      <button
        type="button"
        className="error-state__retry"
        onClick={onRetry}
        data-testid={ERROR_STATE_RETRY_TESTID}
      >
        {retryLabel}
      </button>
    </div>
  );
}

/** Props for {@link NotFoundState}. */
export interface NotFoundStateProps {
  /**
   * Optional "site not found" message. Defaults to a generic message (Req 2.4).
   */
  message?: string;
  /**
   * Optional navigation callback. When provided it is invoked on activation of
   * the home link and the anchor's default navigation is suppressed so a
   * client-side router can own the transition to the Site_Directory. When
   * omitted, the anchor's `href` drives navigation.
   */
  onNavigateHome?: () => void;
  /** Target for the directory link. Defaults to `"/"` (Req 2.4). */
  homeHref?: string;
  /** Optional label for the directory link. Defaults to `"Back to directory"`. */
  homeLabel?: string;
  /** Optional class applied to the root element. */
  className?: string;
}

/**
 * Not-found state rendered on an HTTP 404 for an unknown/unpublished
 * Site_Slug (Req 2.4, 6.3).
 *
 * Shows a "site not found" message and a link back to the Site_Directory
 * (`not-found-state-home-link`). When {@link NotFoundStateProps.onNavigateHome}
 * is supplied it is called on click and default navigation is suppressed for a
 * client-side router; otherwise the `homeHref` anchor navigates.
 */
export function NotFoundState({
  message = "We couldn't find that heritage site.",
  onNavigateHome,
  homeHref = "/",
  homeLabel = "Back to directory",
  className,
}: NotFoundStateProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (onNavigateHome) {
      event.preventDefault();
      onNavigateHome();
    }
  };

  return (
    <div
      className={className ?? "not-found-state"}
      role="alert"
      data-testid={NOT_FOUND_STATE_TESTID}
    >
      <p className="not-found-state__message">{message}</p>
      <a
        href={homeHref}
        className="not-found-state__home-link"
        onClick={handleClick}
        data-testid={NOT_FOUND_STATE_HOME_LINK_TESTID}
      >
        {homeLabel}
      </a>
    </div>
  );
}
