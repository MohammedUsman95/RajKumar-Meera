"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";

interface OpeningCoverProps {
  isOpened: boolean;
  onOpeningStart?: () => void;
  onOpened: (usedVideo: boolean) => void;
}

/**
 * Fits 100% of the 9:16 cover & opening video inside any mobile or desktop viewport
 * without vertical clipping, while staying full-width on portrait phones and <= 480px on desktop.
 */
export const INVITATION_WIDTH_CSS =
  "min(100vw, 480px, max(320px, calc(100dvh * 941 / 1672)))";

export function OpeningCover({
  isOpened,
  onOpeningStart,
  onOpened,
}: OpeningCoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<"closed" | "playing" | "done">("closed");
  const [videoFrameReady, setVideoFrameReady] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const finishedRef = useRef(false);
  const usedVideoRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);

  // Preload opening video immediately for zero-lag playback on tap
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ASSETS.openingVideo) return;
    try {
      video.load();
    } catch {
      // Handled gracefully on play
    }
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const finishOpening = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setPhase("done");
    onOpened(usedVideoRef.current);
  }, [onOpened]);

  const handleOpen = useCallback(() => {
    if (hasTriggeredRef.current || isOpened || phase !== "closed") return;
    hasTriggeredRef.current = true;
    setPhase("playing");
    onOpeningStart?.();

    if (prefersReducedMotion) {
      usedVideoRef.current = false;
      fallbackTimerRef.current = window.setTimeout(finishOpening, 150);
      return;
    }

    const video = videoRef.current;
    if (ASSETS.openingVideo && video && !videoFailed) {
      usedVideoRef.current = true;
      video.currentTime = 0;
      // Slightly brisker natural pacing so the page unlocks quickly once flaps part
      video.playbackRate = 1.25;
      const playPromise = video.play();

      fallbackTimerRef.current = window.setTimeout(finishOpening, 4200);

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          usedVideoRef.current = false;
          setVideoFailed(true);
          if (fallbackTimerRef.current !== null) {
            window.clearTimeout(fallbackTimerRef.current);
          }
          fallbackTimerRef.current = window.setTimeout(finishOpening, 300);
        });
      }
      return;
    }

    usedVideoRef.current = false;
    fallbackTimerRef.current = window.setTimeout(finishOpening, 300);
  }, [
    finishOpening,
    isOpened,
    onOpeningStart,
    phase,
    prefersReducedMotion,
    videoFailed,
  ]);

  const handleVideoPlaying = useCallback(() => {
    setVideoFrameReady(true);
  }, []);

  // Unlock scrolling as soon as the video reaches its static final invitation frame (last ~0.55s)
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || finishedRef.current || !video.duration) return;
    if (video.currentTime >= video.duration - 0.55) {
      finishOpening();
    }
  }, [finishOpening]);

  const handleVideoError = useCallback(() => {
    setVideoFailed(true);
    if (phase === "playing") {
      usedVideoRef.current = false;
      finishOpening();
    }
  }, [finishOpening, phase]);

  return (
    <AnimatePresence>
      {!isOpened && (
        <motion.div
          key="opening-cover-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="50th Wedding Anniversary Invitation Cover"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden bg-gradient-to-b from-[#5c1c1c] via-[#4a1417] to-[#320c0f]"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0.12 : 0.22,
              ease: "easeOut",
            },
          }}
        >
          {/*
            Exact same viewport-safe width & 941/1672 aspect ratio as the invitation column
            so the ENTIRE first page is visible from top border to bottom border on every screen.
          */}
          <div
            className="invitation-frame relative max-h-dvh overflow-hidden bg-[#5c161a] shadow-[0_0_60px_rgba(0,0,0,0.65)]"
            style={{
              width: INVITATION_WIDTH_CSS,
              aspectRatio: `${ASSETS.openingCover.width} / ${ASSETS.openingCover.height}`,
            }}
          >
            {/* Closed burgundy wax seal cover (stays underneath to guarantee zero black frames) */}
            {!imgError ? (
              <picture className="block h-full w-full">
                <source srcSet={ASSETS.openingCover.webpSrc} type="image/webp" />
                <img
                  src={ASSETS.openingCover.src}
                  alt={ASSETS.openingCover.alt}
                  width={ASSETS.openingCover.width}
                  height={ASSETS.openingCover.height}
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

            {/* Real wax-seal opening animation video (preloaded, inline, muted, no controls, plays once) */}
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
                onPlaying={handleVideoPlaying}
                onTimeUpdate={handleTimeUpdate}
                onEnded={finishOpening}
                onError={handleVideoError}
                aria-hidden={phase !== "playing"}
                className={`pointer-events-none absolute inset-0 block h-full w-full object-cover object-center ${
                  phase === "playing" && videoFrameReady
                    ? "opacity-100"
                    : "opacity-0"
                }`}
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
      )}
    </AnimatePresence>
  );
}
