/**
 * Client-side QR image generation and download for the QR_Generator.
 *
 * The QR_Generator encodes the canonical Site_Detail_Page URL (built by
 * `qr.buildDetailUrl` in @shanxi/shared) into a QR code PNG so a Curator can
 * print it on a souvenir and a Visitor can scan it to open the detail page
 * (Req 3.1, 3.3). The generated image is exported as a downloadable PNG file
 * (Req 3.2) at a minimum resolution of 512x512 pixels (Req 3.4).
 *
 * `generateQrPng` is a pure, DOM-independent async function: given a URL it
 * returns the PNG as a data URL together with the image's true pixel
 * dimensions (read from the PNG header). This makes it directly testable —
 * downstream property tests decode the data URL to verify the encoded URL
 * round-trips (Property 5) and that the width/height are each >= 512
 * (Property 6). `downloadQrPng` performs the browser download side effect and
 * is covered by a separate download unit test.
 */

import { create, toDataURL } from "qrcode";
import type { QRCodeErrorCorrectionLevel } from "qrcode";

/**
 * The minimum QR image edge length in pixels. Requirement 3.4 mandates at
 * least 512x512 to support print reproduction; every generated image is
 * guaranteed to be at least this large in both dimensions.
 */
export const MIN_QR_SIZE = 512;

/** Options controlling QR PNG generation. All fields are optional. */
export interface GenerateQrOptions {
  /**
   * Desired edge length in pixels. Values below {@link MIN_QR_SIZE} are
   * raised to {@link MIN_QR_SIZE} so the result always satisfies Req 3.4.
   */
  size?: number;
  /** Quiet-zone margin in modules. Defaults to 4 (the QR spec minimum). */
  margin?: number;
  /** Error correction level. Defaults to "M". */
  errorCorrectionLevel?: QRCodeErrorCorrectionLevel;
}

/** The result of {@link generateQrPng}: a PNG data URL and its true size. */
export interface QrPngResult {
  /** `data:image/png;base64,...` encoding of the QR image. */
  dataUrl: string;
  /** Actual image width in pixels (read from the PNG header). >= 512. */
  width: number;
  /** Actual image height in pixels (read from the PNG header). >= 512. */
  height: number;
}

/**
 * Generate a QR code PNG that encodes `url`.
 *
 * The pixel size is chosen so the output is always at least 512x512 (Req 3.4):
 * the QR symbol's module count is computed up front and an integer pixel scale
 * is selected such that `(modules + 2*margin) * scale >= desiredSize`, where
 * `desiredSize = max(MIN_QR_SIZE, options.size)`. Using an integer scale means
 * the rendered PNG lands on a clean multiple of the module grid and never
 * falls short of the requested size due to rounding.
 *
 * The returned `width`/`height` are read back from the PNG's IHDR header so
 * callers (and tests) get the true encoded dimensions rather than a requested
 * hint.
 *
 * This function is pure and DOM-independent: it relies only on the `qrcode`
 * encoder and base64 decoding, so it runs unchanged in the browser and under
 * a Node/jsdom test runner.
 *
 * @param url - The canonical detail URL to encode (see `qr.buildDetailUrl`).
 * @param options - Optional sizing / encoding overrides.
 * @returns A promise resolving to the PNG data URL and its true dimensions.
 */
export async function generateQrPng(
  url: string,
  options: GenerateQrOptions = {},
): Promise<QrPngResult> {
  const margin = options.margin ?? 4;
  const errorCorrectionLevel = options.errorCorrectionLevel ?? "M";
  const desiredSize = Math.max(
    MIN_QR_SIZE,
    Math.floor(options.size ?? MIN_QR_SIZE),
  );

  // Determine the QR symbol's module count so we can pick an integer pixel
  // scale that guarantees the final image meets the minimum size exactly.
  const symbol = create(url, { errorCorrectionLevel });
  const totalModules = symbol.modules.size + margin * 2;
  const scale = Math.max(1, Math.ceil(desiredSize / totalModules));

  const dataUrl = await toDataURL(url, {
    type: "image/png",
    errorCorrectionLevel,
    margin,
    scale,
  });

  const { width, height } = readPngDimensions(dataUrl);
  return { dataUrl, width, height };
}

/**
 * Trigger a browser download of a QR PNG produced by {@link generateQrPng}.
 *
 * Creates a temporary anchor element pointing at the PNG data URL, marks it
 * with a `download` filename (ensuring a `.png` extension), clicks it to start
 * the download (Req 3.2), and removes it. Requires a DOM; intended for use in
 * the browser and jsdom-based tests.
 *
 * @param dataUrl - The PNG data URL to download.
 * @param filename - The suggested file name; `.png` is appended if missing.
 */
export function downloadQrPng(dataUrl: string, filename: string): void {
  const safeName = filename.toLowerCase().endsWith(".png")
    ? filename
    : `${filename}.png`;

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = safeName;
  link.rel = "noopener";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Read the pixel dimensions of a base64 PNG data URL from its IHDR chunk.
 *
 * A PNG begins with an 8-byte signature followed by the IHDR chunk, whose
 * width and height are big-endian 32-bit integers at byte offsets 16 and 20.
 * Decoding only the header keeps this dependency-free and fast.
 */
function readPngDimensions(dataUrl: string): { width: number; height: number } {
  const commaIndex = dataUrl.indexOf(",");
  const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
  const bytes = base64ToBytes(base64);

  if (bytes.length < 24) {
    throw new Error("Generated QR image is not a valid PNG.");
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16);
  const height = view.getUint32(20);
  return { width, height };
}

/** Decode a base64 string to bytes, working in both browser and Node. */
function base64ToBytes(base64: string): Uint8Array {
  if (typeof atob === "function") {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  // Node fallback when a DOM `atob` is unavailable.
  return Uint8Array.from(Buffer.from(base64, "base64"));
}
