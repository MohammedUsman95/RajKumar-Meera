"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";
import { getCoveredMediaPoint } from "./PetalBurst";

interface OpeningCoverProps {
  /** True once the opening fade has completely finished and scroll is unlocked */
  isOpened: boolean;
  /** Called when the user taps the wax seal (hides background floating petals) */
  onOpeningStart?: () => void;
  /** Called at the exact wax-seal release frame (or fallback reveal) with column-relative burst coords */
  onSealRelease?: (origin: { x: number; y: number }) => void;
  /** Called right when the crossfade to the Main Invitation begins */
  onRevealBegin?: (usedVideo: boolean) => void;
  /** Called ONCE after the crossfade completes so scroll unlocks cleanly with zero jump */
  onOpened: (usedVideo: boolean) => void;
}

/**
 * Full-width on mobile (100vw), cleanly centered 480px invitation column on desktop.
 */
export const INVITATION_WIDTH_CSS = "min(100vw, 480px)";

/**
 * Frame-by-frame verified timestamps for Opening_red_invitation_card_0e4750eb.mp4 (4.032s):
 * - 00:00.90: Wax seal releases from the closed envelope (trigger petal burst here)
 * - 00:01.00–00:02.00: Thread drops stiffly along the parting flaps (baked into the clip)
 * - 00:02.75: Flaps are 100% open on the static Main Invitation frame (begin smooth crossfade here)
 */
const SEAL_RELEASE_TIME_SEC = 0.85;
const CROSSFADE_START_TIME_SEC = 2.75;
const CROSSFADE_DURATION_SEC = 0.28;

export function OpeningCover({
  isOpened,
  onOpeningStart,
  onSealRelease,
  onRevealBegin,
  onOpened,
}: OpeningCoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<
    "closed" | "playing" | "fading" | "done"
  >("closed");
  const [imgError, setImgError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const burstFiredRef = useRef(false);
  const fadeStartedRef = useRef(false);
  const completedRef = useRef(false);
  const usedVideoRef = useRef(false);
  const videoFailedRef = useRef(false);
  const mainImageReadyRef = useRef<Promise<void>>(Promise.resolve());
  const fallbackTimerRef = useRef<number | null>(null);

  // Preload opening video (parked on frame 0) AND preload + decode the Main Invitation image
  useEffect(() => {
    const video = videoRef.current;
    const primeFirstFrame = () => {
      if (video && !hasTriggeredRef.current && video.currentTime === 0) {
        try {
          video.currentTime = 0.01;
        } catch {
          // Ignore seek errors before ready
        }
      }
    };

    if (video && ASSETS.openingVideo) {
      video.addEventListener("loadeddata", primeFirstFrame, { once: true });
      try {
        video.load();
      } catch {
        // Handled gracefully on play
      }
    }

    // Preload and decode the first invitation image so crossfade never flashes blank
    const preloadMain = new window.Image();
    preloadMain.src = ASSETS.mainInvitation.webpSrc;
    mainImageReadyRef.current = preloadMain
      .decode()
      .catch(() => {
        const fallbackImg = new window.Image();
        fallbackImg.src = ASSETS.mainInvitation.src;
        return fallbackImg.decode().catch(() => undefined);
      });

    return () => {
      if (video) {
        video.removeEventListener("loadeddata", primeFirstFrame);
      }
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const emitSealBurst = useCallback(() => {
    if (burstFiredRef.current) return;
    burstFiredRef.current = true;
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const point = getCoveredMediaPoint(
      rect.width,
      rect.height,
      ASSETS.openingVideoFirstFrame.width,
      ASSETS.openingVideoFirstFrame.height,
      0.5,
      0.585
    );
    onSealRelease?.({ x: point.x, y: rect.top + point.y });
  }, [onSealRelease]);

  const completeOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setPhase("done");
    onOpened(usedVideoRef.current);
  }, [onOpened]);

  const beginCrossfade = useCallback(() => {
    if (fadeStartedRef.current || completedRef.current) return;
    fadeStartedRef.current = true;

    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }

    // Wait for Main Invitation image decode (resolves immediately if already preloaded)
    void mainImageReadyRef.current.finally(() => {
      if (completedRef.current) return;

      onRevealBegin?.(usedVideoRef.current);
      setPhase("fading");

      // Reduced motion completes cleanly after a very brief fade
      if (prefersReducedMotion) {
        window.setTimeout(completeOnce, 140);
      }
    });
  }, [completeOnce, onRevealBegin, prefersReducedMotion]);

  const handleOpen = useCallback(() => {
    if (hasTriggeredRef.current || isOpened || phase !== "closed") return;
    hasTriggeredRef.current = true;
    setPhase("playing");
    onOpeningStart?.();

    if (prefersReducedMotion) {
      usedVideoRef.current = false;
      beginCrossfade();
      return;
    }

    const video = videoRef.current;
    if (ASSETS.openingVideo && video && !videoFailed && !videoFailedRef.current) {
      usedVideoRef.current = true;
      video.playbackRate = 1.0;
      const playPromise = video.play();

      // Safety fallback if a browser stalls before reaching CROSSFADE_START_TIME_SEC
      fallbackTimerRef.current = window.setTimeout(() => {
        emitSealBurst();
        beginCrossfade();
      }, 4800);

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          usedVideoRef.current = false;
          videoFailedRef.current = true;
          setVideoFailed(true);
          emitSealBurst();
          beginCrossfade();
        });
      }
      return;
    }

    // Fallback when video is unavailable/blocked
    usedVideoRef.current = false;
    emitSealBurst();
    beginCrossfade();
  }, [
    beginCrossfade,
    emitSealBurst,
    isOpened,
    onOpeningStart,
    phase,
    prefersReducedMotion,
    videoFailed,
  ]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || completedRef.current) return;

    if (!burstFiredRef.current && video.currentTime >= SEAL_RELEASE_TIME_SEC) {
      emitSealBurst();
    }

    if (
      !fadeStartedRef.current &&
      video.currentTime >= CROSSFADE_START_TIME_SEC
    ) {
      beginCrossfade();
    }
  }, [beginCrossfade, emitSealBurst]);

  const handleVideoEnded = useCallback(() => {
    emitSealBurst();
    beginCrossfade();
  }, [beginCrossfade, emitSealBurst]);

  const handleVideoError = useCallback(() => {
    videoFailedRef.current = true;
    setVideoFailed(true);
    if (phase === "playing") {
      usedVideoRef.current = false;
      emitSealBurst();
      beginCrossfade();
    }
  }, [beginCrossfade, emitSealBurst, phase]);

  if (isOpened || phase === "done") return null;

  const isFading = phase === "fading";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="50th Wedding Anniversary Invitation Cover"
      data-opening-phase={phase}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden bg-gradient-to-b from-[#5c1c1c] via-[#4a1417] to-[#320c0f]"
      initial={{ opacity: 1 }}
      animate={{ opacity: isFading ? 0 : 1 }}
      transition={{
        duration: prefersReducedMotion ? 0.14 : CROSSFADE_DURATION_SEC,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        if (isFading) {
          completeOnce();
        }
      }}
    >
      {/*
        Exact same top-aligned width, 941/1672 aspect ratio, and min-h-dvh geometry
        as #main-invitation underneath so the video's final frame aligns 1:1 pixel-for-pixel
        with zero cut, zero jump, and zero double-text ghosting on both mobile and desktop.
      */}
      <div
        ref={frameRef}
        className="invitation-frame relative min-h-dvh overflow-hidden bg-[#5c161a] shadow-[0_0_60px_rgba(0,0,0,0.65)]"
        style={{
          width: INVITATION_WIDTH_CSS,
          aspectRatio: `${ASSETS.openingCover.width} / ${ASSETS.openingCover.height}`,
        }}
      >
        {/* Exact decoded first frame of the opening video underneath for zero color shift */}
        {!imgError ? (
          <picture className="block h-full w-full">
            <source
              srcSet={ASSETS.openingVideoFirstFrame.webpSrc}
              type="image/webp"
            />
            <img
              src={ASSETS.openingVideoFirstFrame.src}
              alt={ASSETS.openingVideoFirstFrame.alt}
              width={ASSETS.openingVideoFirstFrame.width}
              height={ASSETS.openingVideoFirstFrame.height}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              onError={() => setImgError(true)}
              className="block h-full w-full select-none object-cover object-center"
            />
          </picture>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#5c161a] p-8 text-center text-[#fbf2e6]">
            <p className="font-script text-4xl text-[#e7cfa0]">
              Meera &amp; Rajkumar
            </p>
            <p className="mt-2 font-serif-display text-lg text-[#fbf2e6]/90">
              50th Wedding Anniversary
            </p>
            <button
              type="button"
              onClick={handleOpen}
              disabled={phase !== "closed"}
              className="mt-8 rounded-full border border-[#c8a258] bg-[#7a1f24] px-8 py-3 font-serif-display text-lg tracking-wide text-[#e7cfa0] shadow-lg transition hover:bg-[#8d242a]"
            >
              Tap to Open
            </button>
          </div>
        )}

        {/* Opening video parked on frame 0 so tapping plays seamlessly with zero color shift */}
        {ASSETS.openingVideo && !videoFailed && (
          <video
            ref={videoRef}
            src={ASSETS.openingVideo.src}
            poster={ASSETS.openingVideo.poster}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate noremoteplayback"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            onError={handleVideoError}
            className="pointer-events-none absolute inset-0 block h-full w-full object-cover object-center"
          />
        )}

        {/* Interactive wax seal tap target (completely invisible over the original wax seal) */}
        {!imgError && phase === "closed" && (
          <motion.button
            type="button"
            onClick={handleOpen}
            aria-label="Tap wax seal to open Meera and Rajkumar's 50th Wedding Anniversary invitation"
            style={{
              left: "29%",
              top: "48.5%",
              width: "42%",
              height: "20%",
            }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            className="absolute block cursor-pointer rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e7cfa0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#5c161a]"
          >
            <span className="sr-only">Tap to Open Invitation</span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
