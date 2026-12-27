"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { ASSETS, EVENT_CONFIG } from "@/lib/assets";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_TIMESTAMP = Date.parse(EVENT_CONFIG.countdownTargetIso);
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function computeRemaining(nowMs: number): TimeRemaining {
  const diffMs = Math.max(0, TARGET_TIMESTAMP - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function formatUnit(value: number, minDigits = 2): string {
  return String(Math.max(0, value)).padStart(minDigits, "0");
}

/**
 * Exact inner box coordinates measured from
 * "Golden Anniversary Countdown in Burgundy and Gold.png" (1536x1024):
 * - Box 1 border: x 8.63%..27.83% (inner center 18.23%)
 * - Box 2 border: x 29.85%..48.99% (inner center 39.42%)
 * - Box 3 border: x 51.11%..70.21% (inner center 60.66%)
 * - Box 4 border: x 72.30%..91.21% (inner center 81.75%)
 * - All boxes span y 37.0%..71.5%; printed labels sit at y 63.4%..66.7%.
 * - Placing the number box from y 37.0%..63.4% centers lining numerals cleanly above each label.
 */
const COUNTDOWN_BOXES = [
  {
    key: "days" as const,
    label: "Days",
    left: "8.72%",
    width: "19.01%",
    delay: 0.1,
  },
  {
    key: "hours" as const,
    label: "Hours",
    left: "29.95%",
    width: "18.95%",
    delay: 0.2,
  },
  {
    key: "minutes" as const,
    label: "Minutes",
    left: "51.11%",
    width: "19.01%",
    delay: 0.3,
  },
  {
    key: "seconds" as const,
    label: "Seconds",
    left: "72.40%",
    width: "18.68%",
    delay: 0.4,
  },
] as const;

const COUNTDOWN_FRAME = { top: 11.5, right: 8, bottom: 27.5, left: 8 } as const;

/**
 * Sequential reveal regions: heading first, followed by the 4 gold-bordered boxes in sequence.
 */
const COUNTDOWN_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "countdown-heading",
    top: 11.5,
    right: 8,
    bottom: 64,
    left: 8,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "box-days",
    top: 36,
    right: 71.1,
    bottom: 27.5,
    left: 8,
    initialY: 18,
    delay: 0.1,
    duration: 0.65,
  },
  {
    id: "box-hours",
    top: 36,
    right: 50,
    bottom: 27.5,
    left: 28.9,
    initialY: 18,
    delay: 0.2,
    duration: 0.65,
  },
  {
    id: "box-minutes",
    top: 36,
    right: 28.9,
    bottom: 27.5,
    left: 50,
    initialY: 18,
    delay: 0.3,
    duration: 0.65,
  },
  {
    id: "box-seconds",
    top: 36,
    right: 8,
    bottom: 27.5,
    left: 71.1,
    initialY: 18,
    delay: 0.4,
    duration: 0.65,
  },
];

export function CountdownSection() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 0.2 });
  const [remaining, setRemaining] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    const update = () => setRemaining(computeRemaining(Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div ref={wrapperRef}>
      <LayeredArtworkSection
        id="countdown"
        asset={ASSETS.countdown}
        backdropTone="#f8ecdf"
        frameBorders={COUNTDOWN_FRAME}
        regions={COUNTDOWN_REGIONS}
        forceActive={inView}
        ariaLabel="The celebrations begin in — live countdown to 27th January 2027 at 1:00 PM IST"
      >
        <div
          role="timer"
          aria-live="off"
          aria-label={
            remaining
              ? `${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, and ${remaining.seconds} seconds until the celebrations begin`
              : "Countdown to 27th January 2027"
          }
          className="pointer-events-none absolute inset-0"
        >
          {COUNTDOWN_BOXES.map((box) => {
            const value = remaining ? remaining[box.key] : null;
            const display =
              value === null
                ? "--"
                : box.key === "days"
                  ? formatUnit(value, value >= 100 ? 3 : 2)
                  : formatUnit(value, 2);

            return (
              <motion.div
                key={box.key}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={
                  prefersReducedMotion || inView
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 14 }
                }
                transition={{
                  duration: 0.7,
                  delay: box.delay + 0.1,
                  ease: SMOOTH_EASE,
                }}
                style={{
                  left: box.left,
                  top: "37.8%",
                  width: box.width,
                  height: "25.0%",
                }}
                className="absolute flex items-center justify-center"
              >
                {box.key === "seconds" && !prefersReducedMotion ? (
                  <motion.span
                    key={display}
                    initial={{ opacity: 0.72, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="font-serif-display font-semibold leading-none text-[#7b1419]"
                    style={{
                      fontSize: "clamp(1.5rem, 10cqi, 3rem)",
                      fontVariantNumeric: "lining-nums tabular-nums",
                      fontFeatureSettings: '"lnum" 1, "tnum" 1',
                    }}
                  >
                    {display}
                  </motion.span>
                ) : (
                  <span
                    className="font-serif-display font-semibold leading-none text-[#7b1419]"
                    style={{
                      fontSize: "clamp(1.5rem, 10cqi, 3rem)",
                      fontVariantNumeric: "lining-nums tabular-nums",
                      fontFeatureSettings: '"lnum" 1, "tnum" 1',
                    }}
                  >
                    {display}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </LayeredArtworkSection>
    </div>
  );
}
