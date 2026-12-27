"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { ASSETS } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

const FRAME_BORDERS = { top: 7.5, right: 11, bottom: 8.5, left: 11 } as const;

const GOLDEN_COUPLE_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "couple-heading",
    top: 7.5,
    right: 11,
    bottom: 75.6,
    left: 11,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "couple-portrait",
    top: 24.4,
    right: 11,
    bottom: 27.5,
    left: 11,
    initialScale: 0.96,
    delay: 0.16,
    duration: 0.78,
    transformOrigin: "50% 48.5%",
  },
  {
    id: "couple-paragraph",
    top: 72.5,
    right: 11,
    bottom: 8.5,
    left: 11,
    initialY: 16,
    delay: 0.52,
    duration: 0.72,
  },
];

const COUPLE_PARAGRAPH =
  "Meet Meera and Rajkumar, who have spent 50 beautiful years building a life together, creating countless memories and filling their family’s lives with endless love, warmth and happiness.";

export function GoldenCoupleSection() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <LayeredArtworkSection
      id="golden-couple"
      asset={ASSETS.goldenCouple}
      backdropTone="#f8ecdf"
      frameBorders={FRAME_BORDERS}
      regions={GOLDEN_COUPLE_REGIONS}
      ariaLabel="Introducing the Golden Couple — Meera and Rajkumar"
    >
      {/* Subtle warm golden aura gently breathing around the oval portrait frame */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            left: "18%",
            top: "23%",
            width: "64%",
            height: "50%",
          }}
          className="animate-warm-glow pointer-events-none absolute rounded-full bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(208,168,88,0.28)_76%,transparent_94%)]"
        />
      )}

      {/* Place the original photograph inside the frame, including the couple’s feet. */}
      <motion.img
        src={ASSETS.couplePortrait}
        alt="Meera and Rajkumar greeting guests with folded hands"
        loading="lazy"
        draggable={false}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
        className="absolute object-cover"
        style={{
          left: "25.1%",
          top: "26.7%",
          width: "48.8%",
          height: "43.2%",
          borderRadius: "50% / 31.5%",
        }}
      />
      <div className="sr-only">
        <h2>Introducing THE GOLDEN COUPLE</h2>
        <p>{COUPLE_PARAGRAPH}</p>
      </div>
    </LayeredArtworkSection>
  );
}
