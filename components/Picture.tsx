import { IMAGES, type ImageSlot } from "@/lib/images";
import { photoForSlot } from "@/lib/photos";

export interface PictureProps {
  /** Key into lib/images.ts IMAGES; supplies alt, ratio, width, height and srcset. */
  slot: ImageSlot;
  /** Required `sizes` attribute for the srcset. */
  sizes: string;
  /** Above-the-fold image: fetchPriority high, loading eager. Defaults to lazy. */
  priority?: boolean;
  /** e.g. "rounded-arch" for an arch mask. */
  className?: string;
  /** A named place data/photos.json may fill with a bot-added photo (scripts/lib/photo-slots.json). */
  photoSlot?: string;
  "aria-hidden"?: boolean;
}

/**
 * Plain <picture> element built from an IMAGES slot: AVIF source, WebP source,
 * then an <img> carrying the JPEG srcset and a single-file fallback `src`.
 * No next/image -- this is a static export and the images are pre-optimised
 * by scripts/build-images.mjs into lib/images.ts's srcset already.
 */
export default function Picture({
  slot,
  sizes,
  priority = false,
  className = "",
  photoSlot,
  ...rest
}: PictureProps) {
  const entry = IMAGES[slot];
  const photo = photoSlot ? photoForSlot(photoSlot) : null;
  if (photo) {
    // Bot-added photo: one WebP pair (800w and 1600w), no AVIF/JPEG variants.
    return (
      <picture>
        <img
          src={`/img/${photo.key}-800.webp`}
          srcSet={`/img/${photo.key}-800.webp ${photo.w800}w, /img/${photo.key}-1600.webp ${photo.w}w`}
          sizes={sizes}
          alt={photo.alt}
          width={photo.w}
          height={photo.h}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={className}
          {...rest}
        />
      </picture>
    );
  }

  return (
    <picture>
      <source type="image/avif" srcSet={entry.srcset.avif} sizes={sizes} />
      <source type="image/webp" srcSet={entry.srcset.webp} sizes={sizes} />
      <img
        src={entry.fallback}
        srcSet={entry.srcset.jpg}
        sizes={sizes}
        alt={entry.alt}
        width={entry.width}
        height={entry.height}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={className}
        {...rest}
      />
    </picture>
  );
}
