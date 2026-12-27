"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { ImageAsset } from "@/lib/assets";

export interface ArtworkRegion {
  id: string;
  /** Inset bounds as percentages of the full image (0..100) */
  top: number;
  right: number;
  bottom: number;
  left: number;
  /** Starting offset in px (recommended 15–25px) */
  initialX?: number;
  initialY?: number;
  /** Optional starting scale (e.g. 0.97 for portrait) */
  initialScale?: number;
  /** Stagger delay in seconds (recommended 0.15–0.25s steps) */
  delay?: number;
  /** Transition duration in seconds (recommended 0.7–1.0s) */
  duration?: number;
  /** Optional CSS transform-origin (e.g. "50% 48%") */
  transformOrigin?: string;
}

interface LayeredArtworkSectionProps {
  id: string;
  asset: ImageAsset;
  ariaLabel?: string;
  priority?: boolean;
  /** Background color matching the paper tone behind masked regions while revealing */
  maskTone?: string;
  className?: string;
  regions: readonly ArtworkRegion[];
  /** Optional external trigger override (defaults to viewport intersection) */
  forceActive?: boolean;
  /** Skip entrance animation and render immediately settled */
  skipEntrance?: boolean;
  children?: React.ReactNode;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LayeredArtworkSection({
  id,
  asset,
  ariaLabel,
  priority = false,
  maskTone = "#faecdf",
  className = "",
  regions,
  forceActive,
  skipEntrance = false,
  children,
}: LayeredArtworkSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.04 });
  const [hasError, setHasError] = useState(false);
  const [settled, setSettled] = useState(skipEntrance);

  const shouldReveal = forceActive !== undefined ? forceActive : inView;
  const disableMotion = Boolean(prefersReducedMotion) || skipEntrance;

  useEffect(() => {
    if (disableMotion) {
      setSettled(true);
      return;
    }
    if (!shouldReveal || settled) return;

    // Unmount temporary reveal slices immediately after the last region finishes landing
    const maxEndMs =
      Math.max(
        ...regions.map((r) => ((r.delay ?? 0) + (r.duration ?? 0.65)) * 1000),
        650
      ) + 80;

    const timer = window.setTimeout(() => {
      setSettled(true);
    }, maxEndMs);

    return () => window.clearTimeout(timer);
  }, [disableMotion, regions, settled, shouldReveal]);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label={ariaLabel ?? asset.alt}
      data-anim-state={settled ? "settled" : shouldReveal ? "revealing" : "waiting"}
      className={`invitation-frame relative block w-full overflow-hidden bg-[#fbf2e6] ${className}`}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
    >
      {/* Base untouched artwork — guarantees exact aspect ratio, zero layout shift, and seamless final frame */}
      {!hasError ? (
        <picture className="block h-full w-full">
          <source srcSet={asset.webpSrc} type="image/webp" />
          <img
            src={asset.src}
            alt={asset.alt}
            width={asset.width}
            height={asset.height}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : "auto"}
            draggable={false}
            onError={() => setHasError(true)}
            className="block h-full w-full select-none object-cover"
          />
        </picture>
      ) : (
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
      )}

      {/* Masked cinematic entrance layers (unmounted cleanly once settled so zero seams remain) */}
      {!hasError && !disableMotion && !settled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* Softly feathered paper-toned masks hiding each region until its animated slice lands */}
          {regions.map((region) => (
            <motion.div
              key={`mask-${region.id}`}
              initial={{ opacity: 0.96 }}
              animate={shouldReveal ? { opacity: 0 } : { opacity: 0.96 }}
              transition={{
                duration: 0.35,
                delay: (region.delay ?? 0) + (region.duration ?? 0.8) * 0.72,
                ease: "easeOut",
              }}
              style={{
                top: `${region.top}%`,
                right: `${region.right}%`,
                bottom: `${region.bottom}%`,
                left: `${region.left}%`,
                backgroundColor: maskTone,
                boxShadow: `0 0 12px 4px ${maskTone}`,
              }}
              className="absolute rounded-lg"
            />
          ))}

          {/* Animated clipped artwork slices gliding into their exact approved positions */}
          {regions.map((region) => (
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
                duration: region.duration ?? 0.8,
                delay: region.delay ?? 0,
                ease: SMOOTH_EASE,
              }}
              style={{
                clipPath: `inset(${region.top}% ${region.right}% ${region.bottom}% ${region.left}%)`,
                transformOrigin: region.transformOrigin ?? "50% 50%",
              }}
              className="absolute inset-0 will-change-transform"
            >
              <picture className="block h-full w-full">
                <source srcSet={asset.webpSrc} type="image/webp" />
                <img
                  src={asset.src}
                  alt=""
                  width={asset.width}
                  height={asset.height}
                  draggable={false}
                  className="block h-full w-full select-none object-cover"
                />
              </picture>
            </motion.div>
          ))}
        </div>
      )}

      {children}
    </section>
  );
}
