"use client";

import React, { useEffect, useState } from "react";
import { INVITATION_WIDTH_CSS } from "./OpeningCover";

export type PetalSectionMode =
  | "cover"
  | "main-invitation"
  | "mark-your-calendar"
  | "countdown"
  | "celebrations"
  | "golden-couple"
  | "venue-details"
  | "closing";

export interface FloatingPetalsProps {
  /** Current active section driving density, placement, and tint */
  sectionMode: PetalSectionMode;
  /** Temporarily hides petals during opening or calendar scroll videos */
  hidden?: boolean;
}

type PetalColorKey = "burgundy" | "brick" | "rose" | "gold";

interface PetalSpec {
  id: number;
  /** Horizontal anchor (%) — intentionally kept along outer margins to keep center text clean */
  leftPct: number;
  /** Extra outward horizontal nudge (px) applied on the Venue section to keep buttons clear */
  venueShiftPx: number;
  /** Pixel width between 5px and 13px */
  sizePx: number;
  /** Fall duration between 12s and 22s */
  fallDurationSec: number;
  /** Staggered negative/irregular animation delay so petals never cluster */
  fallDelaySec: number;
  /** Independent gentle sway period */
  swayDurationSec: number;
  swayDelaySec: number;
  /** Max horizontal sway amplitude in px */
  swayPx: number;
  swayVariant: "a" | "b";
  rotStartDeg: number;
  rotMidDeg: number;
  rotEndDeg: number;
  /** Target visibility between 0.25 and 0.55 */
  opacity: number;
  /** Organic SVG silhouette index (0..3) */
  shapeIndex: 0 | 1 | 2 | 3;
  /** Primary color on ivory sections */
  ivoryColor: PetalColorKey;
  /** Slightly lighter matte gold / dusty rose for dark burgundy cover & closing cards */
  burgundyBgColor: "lightGold" | "lightRose";
  /** Visible on the opening cover (max 3 petals) */
  activeOnCover: boolean;
  /** Visible on minimal calendar section (max 3 petals) */
  activeOnCalendar: boolean;
  /** Visible on venue section (edge-only petals away from buttons) */
  activeOnVenue: boolean;
  /** Gradual reveal delay (ms) when transitioning from cover to main invitation */
  introDelayMs: number;
}

/**
 * Six thoughtfully spaced, staggered petals:
 * - Strictly 5px–13px size range
 * - Strictly 12s–22s descent durations
 * - Strictly 25%–55% peak opacity
 * - Spread across left/right margin lanes so central invitation text stays unobstructed
 * - Staggered delays ensure 4–6 visible at once on full sections, 2–3 on cover/calendar
 */
const PETAL_SPECS: readonly PetalSpec[] = [
  {
    id: 0,
    leftPct: 6,
    venueShiftPx: -4,
    sizePx: 11,
    fallDurationSec: 17.5,
    fallDelaySec: -2.2,
    swayDurationSec: 6.4,
    swayDelaySec: -1.1,
    swayPx: 11,
    swayVariant: "a",
    rotStartDeg: -18,
    rotMidDeg: 11,
    rotEndDeg: -9,
    opacity: 0.44,
    shapeIndex: 0,
    ivoryColor: "burgundy",
    burgundyBgColor: "lightGold",
    activeOnCover: true,
    activeOnCalendar: true,
    activeOnVenue: true,
    introDelayMs: 0,
  },
  {
    id: 1,
    leftPct: 91,
    venueShiftPx: 4,
    sizePx: 9,
    fallDurationSec: 19.8,
    fallDelaySec: -9.4,
    swayDurationSec: 7.2,
    swayDelaySec: -2.8,
    swayPx: 10,
    swayVariant: "b",
    rotStartDeg: 14,
    rotMidDeg: -13,
    rotEndDeg: 12,
    opacity: 0.38,
    shapeIndex: 1,
    ivoryColor: "gold",
    burgundyBgColor: "lightRose",
    activeOnCover: true,
    activeOnCalendar: true,
    activeOnVenue: true,
    introDelayMs: 0,
  },
  {
    id: 2,
    leftPct: 14,
    venueShiftPx: -12,
    sizePx: 7,
    fallDurationSec: 14.6,
    fallDelaySec: -11.7,
    swayDurationSec: 5.5,
    swayDelaySec: -0.6,
    swayPx: 9,
    swayVariant: "b",
    rotStartDeg: 20,
    rotMidDeg: -8,
    rotEndDeg: 16,
    opacity: 0.34,
    shapeIndex: 2,
    ivoryColor: "rose",
    burgundyBgColor: "lightGold",
    activeOnCover: true,
    activeOnCalendar: false,
    activeOnVenue: true,
    introDelayMs: 250,
  },
  {
    id: 3,
    leftPct: 84,
    venueShiftPx: 14,
    sizePx: 12.5,
    fallDurationSec: 21.4,
    fallDelaySec: -5.3,
    swayDurationSec: 7.9,
    swayDelaySec: -3.4,
    swayPx: 13,
    swayVariant: "a",
    rotStartDeg: -14,
    rotMidDeg: 15,
    rotEndDeg: -11,
    opacity: 0.46,
    shapeIndex: 3,
    ivoryColor: "brick",
    burgundyBgColor: "lightRose",
    activeOnCover: false,
    activeOnCalendar: true,
    activeOnVenue: true,
    introDelayMs: 550,
  },
  {
    id: 4,
    leftPct: 22,
    venueShiftPx: -24,
    sizePx: 6,
    fallDurationSec: 13.2,
    fallDelaySec: -7.9,
    swayDurationSec: 5.1,
    swayDelaySec: -1.9,
    swayPx: 8,
    swayVariant: "a",
    rotStartDeg: -22,
    rotMidDeg: 9,
    rotEndDeg: -15,
    opacity: 0.3,
    shapeIndex: 1,
    ivoryColor: "gold",
    burgundyBgColor: "lightGold",
    activeOnCover: false,
    activeOnCalendar: false,
    activeOnVenue: false,
    introDelayMs: 950,
  },
  {
    id: 5,
    leftPct: 78,
    venueShiftPx: 24,
    sizePx: 10,
    fallDurationSec: 16.4,
    fallDelaySec: -14.1,
    swayDurationSec: 6.8,
    swayDelaySec: -4.1,
    swayPx: 12,
    swayVariant: "b",
    rotStartDeg: 16,
    rotMidDeg: -14,
    rotEndDeg: 9,
    opacity: 0.42,
    shapeIndex: 0,
    ivoryColor: "burgundy",
    burgundyBgColor: "lightRose",
    activeOnCover: false,
    activeOnCalendar: false,
    activeOnVenue: false,
    introDelayMs: 1350,
  },
];

/**
 * Handcrafted irregular curved organic flower petal paths (viewBox 0 0 24 32).
 * Pronounced crescent taper, asymmetrical curved edge, and soft cleft so each
 * silhouette reads unmistakably as a real flower petal even at 6px–13px.
 */
export const PETAL_PATHS: readonly string[] = [
  // 0: Gracefully cupped rose petal with delicate asymmetrical cleft & tapered stem base
  "M14.2 1.6C18.9 2.4 22.8 7.8 21.1 14.9C19.6 21.2 13.8 26.8 6.4 30.6C5.6 24.4 5.9 18.2 7.2 12.6C8.3 7.7 10.6 3.5 13.0 2.6C13.5 3.6 13.9 3.1 14.2 1.6Z",
  // 1: Gently S-curved wind-drifting floral petal with slender pointed base
  "M9.4 1.8C15.8 3.2 21.6 9.1 20.4 16.4C19.3 22.6 14.2 27.6 10.1 30.8C7.6 25.4 3.4 20.6 3.2 14.2C3.0 8.8 5.8 4.2 9.4 1.8Z",
  // 2: Swept crescent jasmine/marigold petal with curled lower tip
  "M16.8 2.2C21.2 6.8 22.2 14.2 18.6 20.8C15.5 26.5 9.8 29.8 4.6 30.5C6.8 24.6 7.4 18.8 8.9 13.2C10.3 8.1 13.2 4.3 16.8 2.2Z",
  // 3: Softly fluted garden-rose petal with organic notch and curved lean
  "M11.6 2.0C16.9 2.1 21.9 6.6 21.6 13.4C21.3 19.7 16.6 25.7 11.4 30.4C6.8 26.8 2.9 21.6 3.6 15.2C4.2 9.4 7.4 4.1 10.4 2.8C10.9 4.2 11.3 3.7 11.6 2.0Z",
];

/** Subtle matte gradients matching the exact requested palette (no glow/sparkle) */
const GRADIENTS = {
  burgundy: { id: "petal-grad-burgundy", start: "#8a444a", end: "#79383E" },
  brick: { id: "petal-grad-brick", start: "#a34c44", end: "#923E37" },
  rose: { id: "petal-grad-rose", start: "#c79e98", end: "#B98D87" },
  gold: { id: "petal-grad-gold", start: "#cfb07e", end: "#C4A16B" },
  lightGold: { id: "petal-grad-light-gold", start: "#dfC69A", end: "#C4A16B" },
  lightRose: { id: "petal-grad-light-rose", start: "#d6b0aa", end: "#B98D87" },
} as const;

function isSlotVisibleInSection(
  petal: PetalSpec,
  mode: PetalSectionMode
): boolean {
  switch (mode) {
    case "cover":
      return petal.activeOnCover;
    case "mark-your-calendar":
      return petal.activeOnCalendar;
    case "venue-details":
      return petal.activeOnVenue;
    case "main-invitation":
    case "countdown":
    case "celebrations":
    case "golden-couple":
    case "closing":
      return true;
  }
}

export function FloatingPetals({
  sectionMode,
  hidden = false,
}: FloatingPetalsProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (reducedMotion) return null;

  const isDarkBurgundyBg =
    sectionMode === "cover" || sectionMode === "closing";
  const isVenue = sectionMode === "venue-details";
  const isMainIntro = sectionMode === "main-invitation";

  return (
    <div
      aria-hidden="true"
      data-petal-mode={sectionMode}
      data-petal-hidden={hidden ? "true" : "false"}
      className="floating-petals-layer pointer-events-none fixed inset-y-0 left-1/2 z-[60] -translate-x-1/2 overflow-hidden transition-opacity duration-500 ease-out"
      style={{ width: INVITATION_WIDTH_CSS, opacity: hidden ? 0 : 1 }}
    >
      {/* Shared matte SVG gradient definitions (zero DOM bloat, zero glow filters) */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {Object.values(GRADIENTS).map((g) => (
            <linearGradient
              key={g.id}
              id={g.id}
              x1="15%"
              y1="5%"
              x2="85%"
              y2="95%"
            >
              <stop offset="0%" stopColor={g.start} />
              <stop offset="100%" stopColor={g.end} />
            </linearGradient>
          ))}
        </defs>
      </svg>

      {PETAL_SPECS.map((petal) => {
        const visible = isSlotVisibleInSection(petal, sectionMode);
        const shiftX = isVenue ? petal.venueShiftPx : 0;
        const heightPx = Math.round(petal.sizePx * 1.33 * 10) / 10;

        // Smooth gradual entrance delay when moving from cover to main invitation
        const transitionDelay =
          visible && isMainIntro ? `${petal.introDelayMs}ms` : "0ms";

        return (
          <div
            key={petal.id}
            style={{
              left: `${petal.leftPct}%`,
              opacity: visible ? 1 : 0,
              transform: `translate3d(${shiftX}px, 0, 0)`,
              transitionProperty: "opacity, transform",
              transitionDuration: "900ms, 800ms",
              transitionTimingFunction: "ease-in-out",
              transitionDelay,
            }}
            className="absolute inset-y-0"
          >
            {/* Persistent vertical descent track (never restarts on section change) */}
            <div
              className="petal-fall-track"
              style={
                {
                  animationDuration: `${petal.fallDurationSec}s`,
                  animationDelay: `${petal.fallDelaySec}s`,
                  "--petal-opacity": petal.opacity,
                } as React.CSSProperties
              }
            >
              {/* Independent gentle horizontal sway & organic tilt */}
              <span
                className="petal-sway-node"
                style={
                  {
                    width: `${petal.sizePx}px`,
                    height: `${heightPx}px`,
                    animationName:
                      petal.swayVariant === "a"
                        ? "petal-sway-a"
                        : "petal-sway-b",
                    animationDuration: `${petal.swayDurationSec}s`,
                    animationDelay: `${petal.swayDelaySec}s`,
                    "--petal-sway": `${petal.swayPx}px`,
                    "--petal-rot-start": `${petal.rotStartDeg}deg`,
                    "--petal-rot-mid": `${petal.rotMidDeg}deg`,
                    "--petal-rot-end": `${petal.rotEndDeg}deg`,
                  } as React.CSSProperties
                }
              >
                <svg
                  viewBox="0 0 24 32"
                  width={petal.sizePx}
                  height={heightPx}
                  className="block h-full w-full overflow-visible"
                >
                  {/* Ivory-background petal fill */}
                  <path
                    d={PETAL_PATHS[petal.shapeIndex]}
                    fill={`url(#${GRADIENTS[petal.ivoryColor].id})`}
                    style={{
                      opacity: isDarkBurgundyBg ? 0 : 1,
                      transition: "opacity 700ms ease-in-out",
                    }}
                  />
                  {/* Slightly lighter matte gold / dusty rose fill for dark burgundy sections */}
                  <path
                    d={PETAL_PATHS[petal.shapeIndex]}
                    fill={`url(#${GRADIENTS[petal.burgundyBgColor].id})`}
                    style={{
                      opacity: isDarkBurgundyBg ? 1 : 0,
                      transition: "opacity 700ms ease-in-out",
                    }}
                  />
                </svg>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
