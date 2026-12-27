"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

interface MainInvitationSectionProps {
  /** True as soon as the opening cover starts crossfading to reveal Section 2 */
  revealActive: boolean;
  /** True once opening has completely finished */
  isOpened: boolean;
  /** True if revealed via the opening MP4 (uses a gentle, no-blank-frame polish) */
  openedViaVideo: boolean;
}

const FRAME_BORDERS = { top: 9.5, right: 12, bottom: 16, left: 12 } as const;

/**
 * Exact non-overlapping bands measured from
 * "Golden Ganesha 50th anniversary invitation.png" (941x1672):
 * 1. Golden Ganesha & "With the blessings of Dadi Maa," (y 9.5%..31.5%)
 * 2. "Meera & Rajkumar" (y 31.5%..58%)
 * 3. "warmly invite you to join them for their 50th Wedding Anniversary celebrations." (y 58%..84%)
 */
function getMainRegions(openedViaVideo: boolean): readonly ArtworkRegion[] {
  const baseOpacity = openedViaVideo ? 0.35 : 0;
  const baseY = openedViaVideo ? 12 : 18;
  return [
    {
      id: "ganesha-blessing",
      top: 9.5,
      right: 12,
      bottom: 68.5,
      left: 12,
      initialOpacity: baseOpacity,
      initialY: baseY,
      delay: 0.04,
      duration: 0.65,
    },
    {
      id: "meera-rajkumar",
      top: 31.5,
      right: 12,
      bottom: 42,
      left: 12,
      initialOpacity: baseOpacity,
      initialY: baseY,
      delay: 0.2,
      duration: 0.72,
    },
    {
      id: "anniversary-message",
      top: 58,
      right: 12,
      bottom: 16,
      left: 12,
      initialOpacity: baseOpacity,
      initialY: baseY,
      delay: 0.38,
      duration: 0.72,
    },
  ];
}

export function MainInvitationSection({
  revealActive,
  isOpened,
  openedViaVideo,
}: MainInvitationSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const regions = getMainRegions(openedViaVideo);

  return (
    <LayeredArtworkSection
      id="main-invitation"
      asset={ASSETS.mainInvitation}
      priority
      backdropTone="#faebde"
      frameBorders={FRAME_BORDERS}
      regions={regions}
      forceActive={revealActive}
      skipEntrance={openedViaVideo}
      className="min-h-dvh"
    >
      {/* Soft warm golden halo gently breathing behind the Golden Ganesha emblem */}
      {isOpened && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            left: "31%",
            top: "9.5%",
            width: "38%",
            height: "18%",
          }}
          className="animate-warm-glow pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(218,175,92,0.38)_0%,rgba(218,175,92,0.1)_48%,transparent_72%)]"
        />
      )}

      {/* Gentle continuous up-and-down motion on the original "Scroll ∨" hint */}
      {isOpened && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          data-scroll-hint="animated"
          className="pointer-events-none absolute inset-0"
        >
          {/* Subtle matching ivory mask strictly over the small Scroll ∨ indicator */}
          <div
            style={{
              left: "44%",
              top: "86.5%",
              width: "12%",
              height: "5.2%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 5px 2px #faebde",
            }}
            className="absolute rounded-md"
          />

          {/* Original clipped Scroll ∨ artwork gently bobbing up and down */}
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              clipPath: "inset(86.4% 43.8% 8.2% 43.8%)",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <picture className="block h-full w-full">
              <source srcSet={ASSETS.mainInvitation.webpSrc} type="image/webp" />
              <img
                src={ASSETS.mainInvitation.src}
                alt=""
                width={ASSETS.mainInvitation.width}
                height={ASSETS.mainInvitation.height}
                draggable={false}
                className="block h-full w-full select-none object-cover"
              />
            </picture>
          </motion.div>
        </div>
      )}

      {/* Single semantic copy for screen readers (never visually duplicated over the artwork) */}
      <div className="sr-only">
        <p>
          With the blessings of Dadi Maa, Meera and Rajkumar warmly invite you
          to join them for their{" "}
          <span className="whitespace-nowrap">50th Wedding Anniversary</span>{" "}
          celebrations.
        </p>
      </div>
    </LayeredArtworkSection>
  );
}
