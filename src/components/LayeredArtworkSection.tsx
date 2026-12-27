"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import type { ImageAsset } from "@/lib/assets";

export interface ArtworkRegion {
  id: string;
  /** Inset bounds as percentages of the full image (0..100) */
  top: number;
  right: number;
  bottom: number;
  left: number;
  /** Custom outline for interlocking lettering. */
  clipPath?: string;
  /** Starting offset in px */
  initialX?: number;
  initialY?: number;
  /** Optional starting scale (e.g. 0.96 for portrait zoom) */
  initialScale?: number;
  /** Stagger delay in seconds */
  delay?: number;
  /** Transition duration in seconds */
  duration?: number;
  /** Optional CSS transform-origin (e.g. "50% 48%") */
  transformOrigin?: string;
}

interface FrameBorders {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface LayeredArtworkSectionProps {
  id: string;
  asset: ImageAsset;
  ariaLabel?: string;
  priority?: boolean;
  /** Subtle backdrop color matching the section paper while slices glide in */
  backdropTone?: string;
  /** Optional outer border strips that stay anchored while interior regions animate */
  frameBorders?: FrameBorders;
  revealBackdrop?: string;
  className?: string;
  regions: readonly ArtworkRegion[];
  /** Optional external trigger override (defaults to one-time viewport intersection) */
  forceActive?: boolean;
  children?: React.ReactNode;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function ArtworkPicture({
  asset,
  priority,
  alt,
  onError,
}: {
  asset: ImageAsset;
  priority?: boolean;
  alt: string;
  onError?: () => void;
}) {
  return (
    <picture className="block h-full w-full">
      <source srcSet={asset.webpSrc} type="image/webp" />
      <img
        src={asset.src}
        alt={alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        onError={onError}
        className="block h-full w-full select-none object-cover"
      />
    </picture>
  );
}

/**
 * Renders an approved single-image invitation section with one-time viewport-triggered
 * partitioned slice reveals — NO flat rectangular patches over damask textures and NO
 * duplicated text. Once the last slice lands, swaps seamlessly to the single untouched image.
 */
export function LayeredArtworkSection({
  id,
  asset,
  ariaLabel,
  priority = false,
  backdropTone = "#f8ecdf",
  frameBorders,
  revealBackdrop,
  className = "",
  regions,
  forceActive,
  children,
}: LayeredArtworkSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.22 });
  const [hasError, setHasError] = useState(false);
  const [settled, setSettled] = useState(false);

  // Subtle scroll-linked warm champagne light sheen across each card as it glides through view
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const sheenX = useTransform(scrollYProgress, [0.1, 0.9], ["-85%", "135%"]);
  const sheenOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.35, 0.65, 0.92],
    [0, 0.22, 0.22, 0]
  );

  const shouldReveal = forceActive !== undefined ? forceActive : inView;
  const disableMotion = Boolean(prefersReducedMotion);

  useEffect(() => {
    if (disableMotion) {
      setSettled(true);
      return;
    }
    if (!shouldReveal || settled) return;

    const maxEndMs =
      Math.max(
        ...regions.map((r) => ((r.delay ?? 0) + (r.duration ?? 0.65)) * 1000),
        650
      ) + 90;

    const timer = window.setTimeout(() => {
      setSettled(true);
    }, maxEndMs);

    return () => window.clearTimeout(timer);
  }, [disableMotion, regions, settled, shouldReveal]);

  const showPartitioned = !hasError && !disableMotion && !settled;

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label={ariaLabel ?? asset.alt}
      data-anim-state={
        settled ? "settled" : shouldReveal ? "revealing" : "waiting"
      }
      className={`invitation-frame relative block w-full overflow-hidden ${className}`}
      style={{
        aspectRatio: `${asset.width} / ${asset.height}`,
        backgroundColor: backdropTone,
      }}
    >
      {hasError ? (
        <div
          role="img"
          aria-label={asset.alt}
          className="flex h-full w-full flex-col items-center justify-center bg-[#fbf2e6] p-8 text-center text-[#6f1d22]"
        >
          <p className="font-script text-3xl text-[#6f1d22]">
            Meera &amp; Rajkumar
          </p>
          <p className="mt-3 font-serif-display text-base leading-relaxed text-[#6f1d22]/85">
            {asset.alt}
          </p>
        </div>
      ) : !showPartitioned ? (
        /* Keep the settled artwork aligned with portrait and button overlays. */
        <div className="relative h-full w-full">
          <ArtworkPicture
            asset={asset}
            priority={priority}
            alt={asset.alt}
            onError={() => setHasError(true)}
          />
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ x: sheenX, opacity: sheenOpacity }}
              className="pointer-events-none absolute inset-y-0 left-0 w-[65%] -skew-x-12 bg-gradient-to-r from-transparent via-[#f6e4be]/40 to-transparent"
            />
          )}
        </div>
      ) : (
        /* Partitioned non-overlapping reveal layers — zero flat cover patches, zero ghosting */
        <div className="relative h-full w-full">
          {/* Accessible hidden base reference for screen readers & error detection */}
          <img
            src={asset.webpSrc}
            alt={asset.alt}
            onError={() => setHasError(true)}
            className="sr-only"
          />

          {revealBackdrop && (
            <img
              src={revealBackdrop}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {/* Anchored outer embossed border strips (always visible framing the card) */}
          {frameBorders && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {frameBorders.top > 0 && (
                <div
                  style={{ clipPath: `inset(0% 0% ${100 - frameBorders.top}% 0%)` }}
                  className="absolute inset-0"
                >
                  <ArtworkPicture asset={asset} priority={priority} alt="" />
                </div>
              )}
              {frameBorders.bottom > 0 && (
                <div
                  style={{ clipPath: `inset(${100 - frameBorders.bottom}% 0% 0% 0%)` }}
                  className="absolute inset-0"
                >
                  <ArtworkPicture asset={asset} priority={priority} alt="" />
                </div>
              )}
              {frameBorders.left > 0 && (
                <div
                  style={{
                    clipPath: `inset(${frameBorders.top}% ${100 - frameBorders.left}% ${frameBorders.bottom}% 0%)`,
                  }}
                  className="absolute inset-0"
                >
                  <ArtworkPicture asset={asset} priority={priority} alt="" />
                </div>
              )}
              {frameBorders.right > 0 && (
                <div
                  style={{
                    clipPath: `inset(${frameBorders.top}% 0% ${frameBorders.bottom}% ${100 - frameBorders.right}%)`,
                  }}
                  className="absolute inset-0"
                >
                  <ArtworkPicture asset={asset} priority={priority} alt="" />
                </div>
              )}
            </div>
          )}

          {/* Animated interior artwork slices gliding smoothly into their exact final coordinates */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {regions.map((region) => {
              return (
                <motion.div
                  key={`slice-${region.id}`}
                  initial={{
                    opacity: 0,
                    x: region.initialX ?? 0,
                    y: region.initialY ?? 0,
                    scale: region.initialScale ?? 1,
                  }}
                  animate={
                    shouldReveal
                      ? { opacity: 1, x: 0, y: 0, scale: 1 }
                      : {
                          opacity: 0,
                          x: region.initialX ?? 0,
                          y: region.initialY ?? 0,
                          scale: region.initialScale ?? 1,
                        }
                  }
                  transition={{
                    duration: region.duration ?? 0.72,
                    delay: region.delay ?? 0,
                    ease: SMOOTH_EASE,
                  }}
                  style={{
                    clipPath: region.clipPath ?? `inset(${region.top}% ${region.right}% ${region.bottom}% ${region.left}%)`,
                    transformOrigin: region.transformOrigin ?? "50% 50%",
                  }}
                  className="absolute inset-0 will-change-transform"
                >
                  <ArtworkPicture asset={asset} priority={priority} alt="" />
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {children}
    </section>
  );
}
