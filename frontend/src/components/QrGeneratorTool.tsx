/**
 * QrGeneratorTool — the Curator-facing view that produces a printable QR code
 * for a Heritage_Site (design "QR_Generator Interface").
 *
 * Given a base URL, a Site_Slug, and an optional locale it builds the exact
 * canonical Site_Detail_Page URL with `qr.buildDetailUrl` (Req 3.1, 3.3),
 * renders that URL as a QR PNG at a minimum of 512x512 pixels (Req 3.4), and
 * offers the image as a downloadable file (Req 3.2).
 *
 * The heavy lifting lives in the pure `generateQrPng` / `downloadQrPng`
 * helpers so it can be unit- and property-tested independently of this
 * component's rendering.
 */

import { useEffect, useState } from "react";
import type { Locale } from "@shanxi/shared";
import { buildDetailUrl } from "@shanxi/shared";
import {
  downloadQrPng,
  generateQrPng,
  MIN_QR_SIZE,
  type QrPngResult,
} from "./qrImage.js";

/** Props for {@link QrGeneratorTool}. */
export interface QrGeneratorToolProps {
  /** Origin (and optional base path) the Heritage_Website is served from. */
  baseUrl: string;
  /** The stable Site_Slug of the Heritage_Site to encode. */
  slug: string;
  /** Optional Supported_Language prefix for the encoded URL. */
  locale?: Locale;
  /** Desired QR edge length in pixels; clamped to a 512px minimum. */
  size?: number;
}

/**
 * Render the QR generation tool for a single Heritage_Site.
 *
 * Regenerates the QR image whenever the encoded URL or requested size changes,
 * shows the rendered PNG, and exposes a download control.
 */
/** Localized UI strings for the QR tool (Req 9.x). */
const QR_STRINGS: Record<Locale, {
  toolLabel: string;
  download: string;
  generateError: string;
  imageAlt: (url: string) => string;
}> = {
  zh: {
    toolLabel: "二维码生成器",
    download: "下载二维码",
    generateError: "无法生成二维码。",
    imageAlt: (url) => `指向 ${url} 的二维码`,
  },
  en: {
    toolLabel: "QR code generator",
    download: "Download QR code",
    generateError: "Could not generate the QR code.",
    imageAlt: (url) => `QR code linking to ${url}`,
  },
};

export function QrGeneratorTool({
  baseUrl,
  slug,
  locale,
  size,
}: QrGeneratorToolProps) {
  const t = QR_STRINGS[locale ?? "en"] ?? QR_STRINGS.en;
  const detailUrl = buildDetailUrl(baseUrl, slug, locale);
  const [qr, setQr] = useState<QrPngResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setQr(null);
    setError(null);

    generateQrPng(detailUrl, { size })
      .then((result) => {
        if (active) {
          setQr(result);
        }
      })
      .catch(() => {
        if (active) {
          setError(t.generateError);
        }
      });

    return () => {
      active = false;
    };
  }, [detailUrl, size]);

  const handleDownload = () => {
    if (qr) {
      downloadQrPng(qr.dataUrl, `qr-${slug}`);
    }
  };

  return (
    <section className="qr-generator" aria-label={t.toolLabel}>
      <p className="qr-generator__url" data-testid="qr-detail-url">
        {detailUrl}
      </p>

      {error !== null && (
        <p className="qr-generator__error" role="alert">
          {error}
        </p>
      )}

      {qr !== null && (
        <>
          <img
            className="qr-generator__image"
            src={qr.dataUrl}
            width={qr.width}
            height={qr.height}
            alt={t.imageAlt(detailUrl)}
            data-testid="qr-image"
          />
          <button
            type="button"
            className="qr-generator__download"
            onClick={handleDownload}
          >
            {t.download}
          </button>
        </>
      )}
    </section>
  );
}

export { MIN_QR_SIZE };
