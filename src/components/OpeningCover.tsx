"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { ASSETS } from "@/lib/assets";
import { getCoveredMediaPoint } from "./PetalBurst";

interface OpeningCoverProps {
  /** True once the opening fade has completely finished and scroll is unlocked */
  isOpened: boolean;
  /** Called when the user taps the wax seal (hides background floating petals) */
  onOpeningStart?: () => void;
  /** Called at the exact wax-seal release frame (or fallback reveal) with column-relative burst coords */
  onSealRelease?: (origin: { x: number; y: number }) => void;
  /** Called when the flaps begin to part. */
  onRevealBegin?: () => void;
  /** Called ONCE after the flaps clear the screen so scroll unlocks cleanly with zero jump */
  onOpened: () => void;
}

/**
 * Full-width on mobile (100vw), cleanly centered 480px invitation column on desktop.
 */
export const INVITATION_WIDTH_CSS = "min(100vw, 480px)";

const SEAL_RELEASE_TIME_SEC = 0.9;
const FLAPS_OPEN_TIME_SEC = 1.78;
const CROSSFADE_TIME_SEC = 2.58;

// Width of the central opening in the original video, measured from its frames.
const OPENING_WIDTHS = [0.04, 0.08, 0.16, 0.27, 0.41, 0.57, 0.73, 0.88, 1];

function revealBehindFlaps(video: HTMLVideoElement, time: number) {
  const progress = Math.max(0, Math.min(8, (time - 1.8) * 10));
  const index = Math.min(7, Math.floor(progress));
  const width = OPENING_WIDTHS[index] +
    (OPENING_WIDTHS[index + 1] - OPENING_WIDTHS[index]) * (progress - index);
  const mediaWidth = Math.max(video.clientWidth, video.clientHeight * 9 / 16);
  const edge = Math.max(0, (video.clientWidth - width * mediaWidth) / 2);
  video.style.maskImage = `linear-gradient(to right, black ${edge}px, transparent ${edge + 2}px, transparent calc(100% - ${edge + 2}px), black calc(100% - ${edge}px))`;
}

export function OpeningCover({
  isOpened,
  onOpeningStart,
  onSealRelease,
  onRevealBegin,
  onOpened,
}: OpeningCoverProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<
    "closed" | "playing" | "fading" | "done"
  >("closed");
  const [imgError, setImgError] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const burstFiredRef = useRef(false);
  const fadeStartedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const completedRef = useRef(false);
  const videoFailedRef = useRef(false);
  const frameCallbackRef = useRef<number | null>(null);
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
    const paper = new window.Image();
    paper.src = ASSETS.invitationPaper;
    const mainReady = preloadMain.decode().catch(() => {
      const fallbackImg = new window.Image();
      fallbackImg.src = ASSETS.mainInvitation.src;
      return fallbackImg.decode().catch(() => undefined);
    });
    mainImageReadyRef.current = Promise.allSettled([
      mainReady, paper.decode(),
    ]).then(
      () => undefined
    );

    return () => {
      if (video) {
        if (frameCallbackRef.current !== null) {
          video.cancelVideoFrameCallback(frameCallbackRef.current);
        }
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
    onOpened();
  }, [onOpened]);

  const beginOpening = useCallback(() => {
    if (fadeStartedRef.current || completedRef.current) return;
    fadeStartedRef.current = true;

    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    const video = videoRef.current;
    if (video && frameCallbackRef.current !== null) {
      video.cancelVideoFrameCallback(frameCallbackRef.current);
      frameCallbackRef.current = null;
    }
    if (video && !video.paused) {
      video.pause();
    }

    // Wait for Main Invitation image decode (resolves immediately if already preloaded)
    void mainImageReadyRef.current.finally(() => {
      if (completedRef.current) return;

      if (!revealStartedRef.current) onRevealBegin?.();
      setPhase("fading");

      // Reduced motion completes cleanly after a very brief fade
      if (prefersReducedMotion) {
        window.setTimeout(completeOnce, 140);
      }
    });
  }, [completeOnce, onRevealBegin, prefersReducedMotion]);

  const updateOpening = useCallback((video: HTMLVideoElement, time: number) => {
    if (time >= SEAL_RELEASE_TIME_SEC) emitSealBurst();
    if (time < FLAPS_OPEN_TIME_SEC) return;
    if (!revealStartedRef.current) {
      revealStartedRef.current = true;
      setRevealing(true);
      onRevealBegin?.();
    }
    revealBehindFlaps(video, time);
    if (time >= CROSSFADE_TIME_SEC) beginOpening();
  }, [beginOpening, emitSealBurst, onRevealBegin]);

  const handleOpen = useCallback(() => {
    if (hasTriggeredRef.current || isOpened || phase !== "closed") return;
    hasTriggeredRef.current = true;
    setPhase("playing");
    onOpeningStart?.();

    if (prefersReducedMotion) {
      beginOpening();
      return;
    }

    const video = videoRef.current;
    if (ASSETS.openingVideo && video && !videoFailed && !videoFailedRef.current) {
      video.playbackRate = 1.0;
      const playPromise = video.play();
      if (video.requestVideoFrameCallback) {
        const watchFrame: VideoFrameRequestCallback = (_, frame) => {
          if (fadeStartedRef.current || completedRef.current) return;
          updateOpening(video, frame.mediaTime);
          if (!fadeStartedRef.current) {
            frameCallbackRef.current = video.requestVideoFrameCallback(watchFrame);
          }
        };
        frameCallbackRef.current = video.requestVideoFrameCallback(watchFrame);
      }

      // Safety fallback if a browser stalls before the seal releases
      fallbackTimerRef.current = window.setTimeout(() => {
        emitSealBurst();
        beginOpening();
      }, 4800);

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          videoFailedRef.current = true;
          setVideoFailed(true);
          emitSealBurst();
          beginOpening();
        });
      }
      return;
    }

    // Fallback when video is unavailable/blocked
    emitSealBurst();
    beginOpening();
  }, [
    beginOpening,
    emitSealBurst,
    isOpened,
    onOpeningStart,
    phase,
    prefersReducedMotion,
    videoFailed,
    updateOpening,
  ]);

  // Older browsers may only provide the coarser timeupdate event.
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.requestVideoFrameCallback) {
      updateOpening(video, video.currentTime);
    }
  }, [updateOpening]);

  const handleVideoEnded = useCallback(() => {
    emitSealBurst();
    beginOpening();
  }, [beginOpening, emitSealBurst]);

  const handleVideoError = useCallback(() => {
    videoFailedRef.current = true;
    setVideoFailed(true);
    if (phase === "playing") {
      emitSealBurst();
      beginOpening();
    }
  }, [beginOpening, emitSealBurst, phase]);

  if (isOpened || phase === "done") return null;

  const isFading = phase === "fading";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="50th Wedding Anniversary Invitation Cover"
      data-opening-phase={phase}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: isFading ? 0 : 1 }}
      transition={{
        duration: prefersReducedMotion ? 0.14 : 0.32,
        ease: "easeOut",
      }}
      onAnimationComplete={() => {
        if (isFading) {
          completeOnce();
        }
      }}
    >

      <div
        ref={frameRef}
        className="invitation-frame relative min-h-dvh overflow-hidden"
        style={{
          width: INVITATION_WIDTH_CSS,
          aspectRatio: `${ASSETS.openingCover.width} / ${ASSETS.openingCover.height}`,
        }}
      >
        {/* Exact decoded first frame of the opening video underneath for zero color shift */}
        {!imgError && !revealing ? (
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
              className="absolute inset-0 block h-full w-full select-none object-cover object-center"
            />
          </picture>
        ) : imgError ? (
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
        ) : null}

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
