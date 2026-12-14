/**
 * Unit / example tests for the QR download trigger (task 4.4).
 *
 * Requirement 3.2 states the QR_Generator SHALL provide the generated QR code
 * as a downloadable image file. These tests assert that:
 *
 *  1. `downloadQrPng` performs a real browser file download of a PNG — it
 *     creates an anchor whose `download` filename ends in `.png` and whose
 *     `href` is the generated `data:image/png` URL, and clicks it.
 *  2. Clicking the "Download QR code" button in `QrGeneratorTool` (which only
 *     appears once QR generation completes) triggers that same PNG download of
 *     the image that was actually rendered.
 *
 * Both tests are deterministic and DOM-only: `generateQrPng` runs under jsdom
 * with no network access, and the download side effect is observed by spying
 * on `HTMLAnchorElement.prototype.click`.
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { QrGeneratorTool } from "./QrGeneratorTool.js";
import { downloadQrPng } from "./qrImage.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/**
 * Spy on anchor clicks and capture the `href`/`download` of the element that
 * was clicked. `downloadQrPng` removes the anchor from the DOM right after the
 * click, so the attributes must be recorded from inside the click handler.
 */
function spyOnAnchorClick(): { hrefs: string[]; downloads: string[] } {
  const hrefs: string[] = [];
  const downloads: string[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
    function (this: HTMLAnchorElement) {
      hrefs.push(this.href);
      downloads.push(this.download);
    },
  );
  return { hrefs, downloads };
}

describe("downloadQrPng", () => {
  it("clicks an anchor that downloads the PNG data URL", () => {
    const { hrefs, downloads } = spyOnAnchorClick();
    const pngDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";

    downloadQrPng(pngDataUrl, "qr-yungang-grottoes");

    expect(hrefs).toEqual([pngDataUrl]);
    expect(downloads).toEqual(["qr-yungang-grottoes.png"]);
    // The temporary anchor must be cleaned up after triggering the download.
    expect(document.querySelector("a[download]")).toBeNull();
  });

  it("appends a .png extension only when one is missing", () => {
    const { downloads } = spyOnAnchorClick();
    const pngDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";

    downloadQrPng(pngDataUrl, "already-named.png");

    expect(downloads).toEqual(["already-named.png"]);
  });
});

describe("QrGeneratorTool download button", () => {
  it("downloads the rendered QR image as a PNG file when clicked", async () => {
    const { hrefs, downloads } = spyOnAnchorClick();

    render(
      <QrGeneratorTool baseUrl="https://shanxi.example" slug="yungang-grottoes" />,
    );

    // The button only appears once the QR image has been generated.
    const downloadButton = await screen.findByRole("button", {
      name: /download qr code/i,
    });

    // The download must reflect the image that was actually rendered.
    const image = screen.getByTestId("qr-image") as HTMLImageElement;
    expect(image.src.startsWith("data:image/png")).toBe(true);

    downloadButton.click();

    await waitFor(() => expect(hrefs).toHaveLength(1));
    expect(hrefs[0]).toBe(image.src);
    expect(hrefs[0].startsWith("data:image/png")).toBe(true);
    expect(downloads[0]).toBe("qr-yungang-grottoes.png");
  });
});
