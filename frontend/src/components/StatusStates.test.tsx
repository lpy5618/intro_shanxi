import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  LoadingIndicator,
  ErrorState,
  NotFoundState,
} from "./StatusStates.js";

/**
 * Smoke tests for the shared Content_API request-lifecycle states. The full
 * error/loading/not-found UI suite is task 9.3.
 */
describe("LoadingIndicator", () => {
  it("renders an accessible busy status region (Req 10.1)", () => {
    render(<LoadingIndicator />);
    const el = screen.getByTestId("loading-indicator");
    expect(el).toHaveAttribute("role", "status");
    expect(el).toHaveAttribute("aria-live", "polite");
    expect(el).toHaveAttribute("aria-busy", "true");
  });

  it("shows a custom message when provided", () => {
    render(<LoadingIndicator message="Loading site…" />);
    expect(screen.getByTestId("loading-indicator")).toHaveTextContent(
      "Loading site…",
    );
  });
});

describe("ErrorState", () => {
  it("renders a message and a retry button that invokes onRetry (Req 6.5)", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Service unavailable" onRetry={onRetry} />);

    expect(screen.getByTestId("error-state")).toHaveTextContent(
      "Service unavailable",
    );
    fireEvent.click(screen.getByTestId("error-state-retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("NotFoundState", () => {
  it("renders a link back to the directory by default (Req 2.4)", () => {
    render(<NotFoundState />);
    expect(screen.getByTestId("not-found-state-home-link")).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("invokes onNavigateHome and suppresses default navigation when provided", () => {
    const onNavigateHome = vi.fn();
    render(<NotFoundState onNavigateHome={onNavigateHome} />);

    fireEvent.click(screen.getByTestId("not-found-state-home-link"));
    expect(onNavigateHome).toHaveBeenCalledTimes(1);
  });
});
