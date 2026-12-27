"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { ASSETS } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

interface MainInvitationSectionProps {
  revealActive: boolean;
  isOpened: boolean;
}

// Reveal the original lettering in place. Each band ends in the space between lines.
const MAIN_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "ganesha-blessing",
    top: 9.5, right: 11, bottom: 68.5, left: 11,
    duration: 0.55,
  },
  {
    id: "meera",
    top: 31.5, right: 11, bottom: 57.3, left: 11,
    delay: 0.32, duration: 0.85,
  },
  {
    id: "ampersand",
    top: 42.7, right: 44, bottom: 52, left: 44,
    delay: 0.68, duration: 0.58,
  },
  {
    id: "rajkumar",
    top: 45, right: 11, bottom: 42, left: 11,
    clipPath: "polygon(11% 45%, 44% 45%, 44% 48%, 56% 48%, 56% 45%, 89% 45%, 89% 58%, 11% 58%)",
    delay: 0.88, duration: 0.88,
  },
  {
    id: "anniversary-message",
    top: 58, right: 11, bottom: 16, left: 11,
    delay: 1.25, duration: 0.75,
  },
  {
    id: "scroll-hint",
    top: 84, right: 40, bottom: 7, left: 40,
    delay: 1.65, duration: 0.5,
  },
];

export function MainInvitationSection({
  revealActive,
  isOpened,
}: MainInvitationSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      className="relative w-full min-h-dvh overflow-hidden"
      style={{ aspectRatio: "941 / 1672" }}
    >
      <LayeredArtworkSection
        id="main-invitation"
        asset={ASSETS.mainInvitation}
        priority
        backdropTone="#faebde"
        className="!absolute left-1/2 top-1/2 min-w-[56.28dvh] -translate-x-1/2 -translate-y-1/2"
        revealBackdrop={ASSETS.invitationPaper}
        regions={MAIN_REGIONS}
        forceActive={revealActive}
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
            className="pointer-events-none absolute inset-0 hidden [[data-anim-state=settled]_&]:block"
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
    </div>
  );
}
