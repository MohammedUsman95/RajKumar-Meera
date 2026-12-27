"use client";

import React, { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { INVITATION_WIDTH_CSS } from "./OpeningCover";

export interface BurstEvent {
  id: string;
  /** X coordinate in px relative to the invitation column's left edge */
  originX: number;
  /** Y coordinate in px relative to the viewport top */
  originY: number;
}

interface PetalBurstLayerProps {
  bursts: readonly BurstEvent[];
  onBurstComplete: (id: string) => void;
}

interface BurstPetalParticle {
  index: number;
  shapeIndex: 0 | 1 | 2 | 3;
  gradientId: string;
  widthPx: number;
  heightPx: number;
  /** Initial fountain peak offset */
  midX: number;
  midY: number;
  /** Final fluttered drift offset */
  endX: number;
  endY: number;
  startRot: number;
  midRot: number;
  endRot: number;
  /** 3D tumble angles for realistic fluttering petals */
  tumbleX: number;
  tumbleY: number;
  peakOpacity: number;
  durationSec: number;
  delaySec: number;
  isForeground: boolean;
}

/**
 * Rich, velvety 3D-shaded rose petal silhouettes (viewBox 0 0 36 44)
 * with organic curled edges and soft inner highlight veins.
 */
const LUSH_PETAL_SHAPES: readonly { body: string; vein: string }[] = [
  // 0: Full velvety garden rose petal with soft upper heart-cleft
  {
    body: "M18.4 2.2C25.6 1.4 33.4 8.2 33.6 17.6C33.8 27.2 26.2 36.8 17.6 41.8C9.8 37.2 2.6 28.4 2.8 18.2C3.0 9.0 9.6 2.6 16.4 3.4C17.2 4.8 17.8 4.2 18.4 2.2Z",
    vein: "M18 8C19.5 16 18.8 26 17.5 36",
  },
  // 1: Gently cupped asymmetrical rose petal with swept tip
  {
    body: "M21.2 2.4C29.4 5.2 34.8 14.2 32.0 24.4C29.4 33.6 20.4 39.8 11.2 42.0C6.4 35.4 3.2 26.8 4.8 17.8C6.4 9.2 13.4 3.4 21.2 2.4Z",
    vein: "M20 9C18 18 15 27 12.5 36",
  },
  // 2: Wide ruffled outer rose petal with curled edge
  {
    body: "M15.6 2.8C24.2 1.8 33.2 9.4 32.6 19.2C32.0 28.8 24.4 37.8 16.2 41.4C8.4 37.6 2.2 29.4 3.6 19.6C4.8 11.0 9.2 4.6 15.6 2.8Z",
    vein: "M16.5 9C17.8 18 17.5 27 16.2 35",
  },
  // 3: Graceful teardrop damask rose petal
  {
    body: "M18.0 1.8C25.8 6.4 32.4 15.6 30.8 25.4C29.4 34.0 22.8 39.8 16.8 42.2C10.8 39.4 4.4 33.2 4.2 24.2C4.0 14.6 10.6 6.2 18.0 1.8Z",
    vein: "M18 8C17.6 18 17.2 27 16.8 36",
  },
];

const BURST_GRADIENTS = [
  { id: "pb-velvet-burgundy", from: "#a62432", mid: "#7e1621", to: "#560c14" },
  { id: "pb-royal-crimson", from: "#c93b47", mid: "#9a202b", to: "#6c121a" },
  { id: "pb-dusty-rose", from: "#e8a8a3", mid: "#cc7f79", to: "#9e5350" },
  { id: "pb-soft-blush", from: "#f8dad6", mid: "#e6b4ae", to: "#c4847e" },
  { id: "pb-warm-ivory", from: "#fffaf3", mid: "#f5e4d2", to: "#dec2a6" },
  { id: "pb-champagne-rose", from: "#f5dfb6", mid: "#d9b47a", to: "#b58b4e" },
] as const;

const PETAL_COUNT = 88;
const CLEANUP_MS = 3500;

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateParticles(seedOffset: number): BurstPetalParticle[] {
  const list: BurstPetalParticle[] = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    const s = seedOffset + i * 4.31;
    // Two lush overlapping waves: Wave 1 explosive fountain, Wave 2 billowing shower
    const isWave2 = i >= 48;
    const baseAngle = ((i % 48) / 48) * Math.PI * 2;
    const angle = baseAngle + (seeded(s + 1) - 0.5) * 0.48;

    // Generous spread across the full invitation width
    const speed = isWave2
      ? 65 + seeded(s + 2) * 165
      : 95 + seeded(s + 2) * 185;
    const upwardBoost = isWave2
      ? 35 + seeded(s + 3) * 85
      : 55 + seeded(s + 3) * 115;

    const midX = Math.cos(angle) * speed * 0.82;
    const midY = Math.sin(angle) * speed * 0.65 - upwardBoost;
    const flutterX = (seeded(s + 4) - 0.5) * 95;
    const gravityY = 175 + seeded(s + 5) * 235;

    // Varied depth sizes: background (12–16px), mid (17–23px), lush foreground (24–31px)
    const depthRoll = seeded(s + 6);
    const isForeground = depthRoll > 0.72;
    const widthPx = isForeground
      ? 23 + seeded(s + 7) * 8
      : depthRoll > 0.3
        ? 16 + seeded(s + 7) * 7
        : 11.5 + seeded(s + 7) * 4.5;
    const heightPx = Math.round(widthPx * 1.24 * 10) / 10;

    const startRot = Math.round((seeded(s + 8) - 0.5) * 120);
    const spin = (seeded(s + 9) > 0.5 ? 1 : -1) * (120 + seeded(s + 10) * 240);

    list.push({
      index: i,
      shapeIndex: (i % 4) as 0 | 1 | 2 | 3,
      gradientId:
        BURST_GRADIENTS[Math.floor(seeded(s + 11) * BURST_GRADIENTS.length)].id,
      widthPx: Math.round(widthPx * 10) / 10,
      heightPx,
      midX: Math.round(midX * 10) / 10,
      midY: Math.round(midY * 10) / 10,
      endX: Math.round((midX * 1.32 + flutterX) * 10) / 10,
      endY: Math.round((midY + gravityY) * 10) / 10,
      startRot,
      midRot: Math.round(startRot + spin * 0.48),
      endRot: Math.round(startRot + spin),
      tumbleX: Math.round((seeded(s + 12) - 0.5) * 150),
      tumbleY: Math.round((seeded(s + 13) - 0.5) * 180),
      peakOpacity: isForeground ? 0.94 : 0.8 + seeded(s + 14) * 0.14,
      durationSec: (isWave2 ? 2.25 : 1.95) + seeded(s + 15) * 0.85,
      delaySec: isWave2 ? 0.12 + seeded(s + 16) * 0.28 : seeded(s + 16) * 0.14,
      isForeground,
    });
  }
  return list;
}

function SingleBurst({
  burst,
  onComplete,
}: {
  burst: BurstEvent;
  onComplete: (id: string) => void;
}) {
  const particles = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < burst.id.length; i++) {
      hash = (hash * 31 + burst.id.charCodeAt(i)) % 997;
    }
    return generateParticles(hash + 23);
  }, [burst.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => onComplete(burst.id), CLEANUP_MS);
    return () => window.clearTimeout(timer);
  }, [burst.id, onComplete]);

  return (
    <div
      data-petal-burst={burst.id}
      style={{
        left: `${burst.originX}px`,
        top: `${burst.originY}px`,
        perspective: "600px",
      }}
      className="pointer-events-none absolute"
    >
      {particles.map((p) => {
        const shape = LUSH_PETAL_SHAPES[p.shapeIndex];
        return (
          <motion.span
            key={p.index}
            initial={{
              x: 0,
              y: 0,
              scale: 0.3,
              rotate: p.startRot,
              rotateX: 0,
              rotateY: 0,
              opacity: 0,
            }}
            animate={{
              x: [0, p.midX, p.endX],
              y: [0, p.midY, p.endY],
              scale: [0.3, 1.08, 0.92],
              rotate: [p.startRot, p.midRot, p.endRot],
              rotateX: [0, p.tumbleX * 0.6, p.tumbleX],
              rotateY: [0, p.tumbleY * 0.55, p.tumbleY],
              opacity: [0, p.peakOpacity, p.peakOpacity * 0.85, 0],
            }}
            transition={{
              duration: p.durationSec,
              delay: p.delaySec,
              times: [0, 0.3, 0.75, 1],
              ease: [0.16, 0.86, 0.3, 1],
            }}
            style={{
              width: `${p.widthPx}px`,
              height: `${p.heightPx}px`,
              marginLeft: `${-p.widthPx / 2}px`,
              marginTop: `${-p.heightPx / 2}px`,
              filter: p.isForeground
                ? "drop-shadow(0 3px 5px rgba(58, 12, 16, 0.28))"
                : "drop-shadow(0 1px 2px rgba(58, 12, 16, 0.16))",
            }}
            className="pointer-events-none absolute block will-change-transform"
          >
            <svg
              viewBox="0 0 36 44"
              width={p.widthPx}
              height={p.heightPx}
              className="block h-full w-full overflow-visible"
            >
              <path d={shape.body} fill={`url(#${p.gradientId})`} />
              <path
                d={shape.vein}
                stroke="rgba(255,248,240,0.28)"
                strokeWidth="0.9"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </motion.span>
        );
      })}
    </div>
  );
}

/**
 * Lush celebratory rose-petal burst layer rendered at z-70 (above opening cover
 * video, calendar video, and background floating petals) with pointer-events: none.
 */
export function PetalBurstLayer({
  bursts,
  onBurstComplete,
}: PetalBurstLayerProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion || bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-[70] -translate-x-1/2 overflow-hidden"
      style={{ width: INVITATION_WIDTH_CSS }}
    >
      {/* Shared velvety rose-petal gradient definitions */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {BURST_GRADIENTS.map((g) => (
            <linearGradient
              key={g.id}
              id={g.id}
              x1="20%"
              y1="5%"
              x2="80%"
              y2="95%"
            >
              <stop offset="0%" stopColor={g.from} />
              <stop offset="55%" stopColor={g.mid} />
              <stop offset="100%" stopColor={g.to} />
            </linearGradient>
          ))}
        </defs>
      </svg>

      {bursts.map((burst) => (
        <SingleBurst
          key={burst.id}
          burst={burst}
          onComplete={onBurstComplete}
        />
      ))}
    </div>
  );
}

/**
 * Computes the exact displayed pixel coordinates of a normalized point (normX, normY)
 * inside a container rendering media with CSS `object-cover object-center`.
 */
export function getCoveredMediaPoint(
  containerW: number,
  containerH: number,
  mediaW: number,
  mediaH: number,
  normX: number,
  normY: number
): { x: number; y: number } {
  const scale = Math.max(containerW / mediaW, containerH / mediaH);
  const renderedW = mediaW * scale;
  const renderedH = mediaH * scale;
  const offsetX = (containerW - renderedW) / 2;
  const offsetY = (containerH - renderedH) / 2;
  return {
    x: offsetX + normX * renderedW,
    y: offsetY + normY * renderedH,
  };
}
