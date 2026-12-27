"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

interface MainInvitationSectionProps {
  isOpened: boolean;
  openedViaVideo: boolean;
}

/**
 * Exact content bands measured from "Golden Ganesha 50th anniversary invitation.png" (941x1672):
 * - Ganesha & "With the blessings of Dadi Maa,": y 10%..31%
 * - "Meera": y 32%..43%
 * - "& Rajkumar": y 43%..58%
 * - Supporting message ("warmly invite you..." + "50th Wedding Anniversary celebrations."): y 58%..77%
 */
const MAIN_INVITATION_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "ganesha-blessing",
    top: 9.5,
    right: 14,
    bottom: 69,
    left: 14,
    initialY: 16,
    delay: 0,
    duration: 0.8,
  },
  {
    id: "meera",
    top: 31.5,
    right: 16,
    bottom: 57,
    left: 16,
    initialY: 18,
    delay: 0.2,
    duration: 0.8,
  },
  {
    id: "rajkumar",
    top: 43,
    right: 14,
    bottom: 42,
    left: 14,
    initialY: 18,
    delay: 0.4,
    duration: 0.8,
  },
  {
    id: "supporting-copy",
    top: 58,
    right: 14,
    bottom: 22.5,
    left: 14,
    initialY: 16,
    delay: 0.62,
    duration: 0.85,
  },
];

export function MainInvitationSection({
  isOpened,
  openedViaVideo,
}: MainInvitationSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <LayeredArtworkSection
      id="main-invitation"
      asset={ASSETS.mainInvitation}
      priority
      maskTone="#faebde"
      regions={MAIN_INVITATION_REGIONS}
      forceActive={isOpened}
      /*
        When the real opening video plays, its final frame is already the complete
        Main Invitation — skip masking it out so the handoff has zero flash or flicker.
        If opened without video (fallback), run the full sequential masked reveal.
      */
      skipEntrance={openedViaVideo}
    >
      {/* Gentle continuous up-and-down motion on the original "Scroll ∨" hint */}
      {isOpened && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          data-scroll-hint="animated"
          className="pointer-events-none absolute inset-0"
        >
          {/* Matching ivory mask over the static Scroll ∨ pixels (x 43.5%..56.5%, y 86.2%..92.2%) */}
          <div
            style={{
              left: "43.5%",
              top: "86.2%",
              width: "13%",
              height: "6%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 6px 3px #faebde",
            }}
            className="absolute rounded-md"
          />

          {/* Original clipped Scroll ∨ artwork floating gently up and down */}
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

      <div className="sr-only">
        <p>With the blessings of Dadi Maa,</p>
        <h1>Meera &amp; Rajkumar</h1>
        <p>
          warmly invite you to join them for their{" "}
          <span className="whitespace-nowrap">50th Wedding Anniversary</span>{" "}
          celebrations.
        </p>
      </div>
    </LayeredArtworkSection>
  );
}
