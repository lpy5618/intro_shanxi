/**
 * ImageLightbox — a full-screen overlay for viewing gallery images at large
 * size (Site_Detail_Page enhancement).
 *
 * Opened by clicking a gallery thumbnail on the {@link SiteDetailPage}. Shows
 * the selected image centered on a dimmed backdrop with previous/next controls
 * and a close button. Supports keyboard interaction: Escape closes, ArrowLeft/
 * ArrowRight navigate. It is rendered outside the gallery `<section>` so it
 * never affects the gallery's image count (see the detail-page property test).
 *
 * Presentational + controlled: the parent owns the open state and current
 * index. When `index` is `null` nothing renders.
 */

import { useCallback, useEffect } from "react";

/** A single viewable image in the lightbox. */
export interface LightboxImage {
  src: string;
  alt: string;
}

/** Props for {@link ImageLightbox}. */
export interface ImageLightboxProps {
  /** The images available to page through. */
  images: LightboxImage[];
  /** The active image index, or `null` when the lightbox is closed. */
  index: number | null;
  /** Close the lightbox. */
  onClose: () => void;
  /** Move to a new index (already clamped by the caller or here). */
  onIndexChange: (index: number) => void;
}

/**
 * Render the full-screen image viewer. Returns `null` when closed or when the
 * index is out of range.
 */
export function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: ImageLightboxProps) {
  const isOpen = index !== null && index >= 0 && index < images.length;

  const goPrev = useCallback(() => {
    if (index === null) {
      return;
    }
    onIndexChange((index - 1 + images.length) % images.length);
  }, [index, images.length, onIndexChange]);

  const goNext = useCallback(() => {
    if (index === null) {
      return;
    }
    onIndexChange((index + 1) % images.length);
  }, [index, images.length, onIndexChange]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        goPrev();
      } else if (event.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    // Prevent the page behind the overlay from scrolling while it is open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose, goPrev, goNext]);

  if (!isOpen || index === null) {
    return null;
  }

  const current = images[index];
  const hasMultiple = images.length > 1;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      data-testid="image-lightbox"
      onClick={onClose}
    >
      <button
        type="button"
        className="lightbox__close"
        aria-label="Close"
        onClick={onClose}
        data-testid="image-lightbox-close"
      >
        ×
      </button>

      {hasMultiple && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          aria-label="Previous image"
          onClick={(event) => {
            event.stopPropagation();
            goPrev();
          }}
          data-testid="image-lightbox-prev"
        >
          ‹
        </button>
      )}

      <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
        <img
          className="lightbox__image"
          src={current.src}
          alt={current.alt}
          data-testid="image-lightbox-image"
        />
        {(current.alt !== "" || hasMultiple) && (
          <figcaption className="lightbox__caption">
            {current.alt}
            {hasMultiple && (
              <span className="lightbox__counter">
                {" "}
                {index + 1} / {images.length}
              </span>
            )}
          </figcaption>
        )}
      </figure>

      {hasMultiple && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          aria-label="Next image"
          onClick={(event) => {
            event.stopPropagation();
            goNext();
          }}
          data-testid="image-lightbox-next"
        >
          ›
        </button>
      )}
    </div>
  );
}
