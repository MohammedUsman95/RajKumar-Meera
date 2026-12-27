"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

const FRAME_BORDERS = { top: 7.5, right: 11, bottom: 8.5, left: 11 } as const;

/**
 * Section 6 — The Golden Couple ("Introducing the golden couple.png", 941x1672):
 * 1. Heading ("Introducing THE GOLDEN COUPLE"): y 7.5%..24.4%
 * 2. Couple portrait oval: y 24.4%..72.5% (gentle zoom 0.96 -> 1)
 * 3. Paragraph below portrait: y 72.5%..88.5% (soft fade-in)
 *
 * NOTE: The original paragraph is baked onto the embossed ivory damask texture in
 * "Introducing the golden couple.png" (x 11.7%..86.1%, y 73.1%..88.2%).
 * To avoid visible flat patches over the damask texture or duplicated lettering,
 * we preserve the original artwork until a text-free clean background replacement
 * is supplied; once ASSETS.goldenCoupleClean is provided, real HTML text rendered
 * in Source Serif 4 regular (burgundy, relaxed leading) activates automatically.
 */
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
    top: 72.2,
    right: 11,
    bottom: 8.5,
    left: 11,
    initialY: 16,
    delay: 0.34,
    duration: 0.72,
  },
];

const COUPLE_PARAGRAPH =
  "Meet Meera and Rajkumar, who have spent 50 beautiful years building a life together, creating countless memories and filling their family’s lives with endless love, warmth and happiness.";

export function GoldenCoupleSection() {
  const prefersReducedMotion = useReducedMotion();
  const cleanAsset = ASSETS.goldenCoupleClean;

  return (
    <LayeredArtworkSection
      id="golden-couple"
      asset={cleanAsset ?? ASSETS.goldenCouple}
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

      {/* Real HTML Source Serif 4 paragraph activates automatically when clean background asset is supplied */}
      {cleanAsset ? (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.72, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          style={{
            left: "11.5%",
            top: "73%",
            width: "77%",
            height: "15.5%",
          }}
          className="absolute flex items-center justify-center px-2 text-center"
        >
          <p
            className="font-source-serif font-normal leading-[1.58] text-[#7b1419]"
            style={{ fontSize: "clamp(0.88rem, 3.85cqi, 1.12rem)" }}
          >
            {COUPLE_PARAGRAPH}
          </p>
        </motion.div>
      ) : (
        <div className="sr-only">
          <h2>Introducing THE GOLDEN COUPLE</h2>
          <p>{COUPLE_PARAGRAPH}</p>
        </div>
      )}
    </LayeredArtworkSection>
  );
}

