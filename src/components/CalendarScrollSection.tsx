"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ASSETS } from "@/lib/assets";

type ScrollState = "closed" | "playing" | "opened";

const PULL_THRESHOLD_PX = 24;
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface CalendarScrollSectionProps {
  onVideoPlayingChange?: (playing: boolean) => void;
}

export function CalendarScrollSection({
  onVideoPlayingChange,
}: CalendarScrollSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  const [state, setState] = useState<ScrollState>("closed");
  const [entranceSettled, setEntranceSettled] = useState(false);
  const [pullOffset, setPullOffset] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  // Settle entrance slices quickly so tassel sway & interaction feel immediate
  useEffect(() => {
    if (prefersReducedMotion) {
      setEntranceSettled(true);
      return;
    }
    if (!inView || entranceSettled) return;
    const timer = window.setTimeout(() => setEntranceSettled(true), 820);
    return () => window.clearTimeout(timer);
  }, [entranceSettled, inView, prefersReducedMotion]);

  const triggerReveal = useCallback(() => {
    if (triggeredRef.current || state !== "closed") return;
    triggeredRef.current = true;
    setEntranceSettled(true);
    setPullOffset(0);

    // Respect reduced-motion or fallback if video failed
    if (prefersReducedMotion || videoError) {
      setState("opened");
      onVideoPlayingChange?.(false);
      return;
    }

    setState("playing");
    onVideoPlayingChange?.(true);
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setVideoError(true);
          setState("opened");
          onVideoPlayingChange?.(false);
        });
      }
    } else {
      setState("opened");
      onVideoPlayingChange?.(false);
    }
  }, [onVideoPlayingChange, prefersReducedMotion, state, videoError]);

  const handleVideoEnded = useCallback(() => {
    setState("opened");
    onVideoPlayingChange?.(false);
  }, [onVideoPlayingChange]);

  const handleVideoError = useCallback(() => {
    setVideoError(true);
    if (state === "playing") {
      setState("opened");
      onVideoPlayingChange?.(false);
    }
  }, [onVideoPlayingChange, state]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (state !== "closed") return;
    dragStartYRef.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (state !== "closed" || dragStartYRef.current === null) return;
    const deltaY = Math.max(0, e.clientY - dragStartYRef.current);
    setPullOffset(Math.min(deltaY, 44));
    if (deltaY >= PULL_THRESHOLD_PX) {
      dragStartYRef.current = null;
      triggerReveal();
    }
  };

  const handlePointerUpOrCancel = () => {
    dragStartYRef.current = null;
    setPullOffset(0);
  };

  const showEntrance =
    state === "closed" && !prefersReducedMotion && !entranceSettled;
  const showTasselSway =
    state === "closed" && !prefersReducedMotion && entranceSettled;

  return (
    <section
      ref={sectionRef}
      id="mark-your-calendar"
      aria-label="Mark your calendar — 27th and 28th January, 2027"
      data-scroll-state={state}
      className="invitation-frame relative block w-full overflow-hidden bg-[#fbf2e6]"
      style={{
        aspectRatio: `${ASSETS.calendarClosed.width} / ${ASSETS.calendarClosed.height}`,
      }}
    >
      {/* Layer 1: Closed parchment scroll (initial state) */}
      <picture
        className={`absolute inset-0 block h-full w-full transition-opacity duration-300 ${
          state === "closed" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <source srcSet={ASSETS.calendarClosed.webpSrc} type="image/webp" />
        <img
          src={ASSETS.calendarClosed.src}
          alt={ASSETS.calendarClosed.alt}
          width={ASSETS.calendarClosed.width}
          height={ASSETS.calendarClosed.height}
          loading="lazy"
          draggable={false}
          className="block h-full w-full select-none object-cover"
        />
      </picture>

      {/* Entrance reveal layers for Heading + Closed Scroll & Tassel (triggers once on viewport entry) */}
      {showEntrance && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* Paper mask covering heading (y 21%..31.5%) */}
          <div
            style={{
              top: "21%",
              right: "11%",
              bottom: "68.5%",
              left: "11%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 6px 2px #faebde",
            }}
            className="absolute rounded-[4px]"
          />
          {/* Paper mask covering scroll bars, tassel & PULL TO REVEAL (y 31.8%..55%) */}
          <div
            style={{
              top: "31.8%",
              right: "8.5%",
              bottom: "45%",
              left: "8.5%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 6px 2px #faebde",
            }}
            className="absolute rounded-[4px]"
          />

          {/* Heading soft fade-in */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.65, delay: 0, ease: SMOOTH_EASE }}
            style={{ clipPath: "inset(21% 11% 68.5% 11%)" }}
            className="absolute inset-0 will-change-transform"
          >
            <picture className="block h-full w-full">
              <source srcSet={ASSETS.calendarClosed.webpSrc} type="image/webp" />
              <img
                src={ASSETS.calendarClosed.src}
                alt=""
                width={ASSETS.calendarClosed.width}
                height={ASSETS.calendarClosed.height}
                draggable={false}
                className="block h-full w-full select-none object-cover"
              />
            </picture>
          </motion.div>

          {/* Scroll and tassel subtle entrance */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={
              inView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 18, scale: 0.98 }
            }
            transition={{ duration: 0.65, delay: 0.12, ease: SMOOTH_EASE }}
            style={{
              clipPath: "inset(31.8% 8.5% 45% 8.5%)",
              transformOrigin: "50% 40%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <picture className="block h-full w-full">
              <source srcSet={ASSETS.calendarClosed.webpSrc} type="image/webp" />
              <img
                src={ASSETS.calendarClosed.src}
                alt=""
                width={ASSETS.calendarClosed.width}
                height={ASSETS.calendarClosed.height}
                draggable={false}
                className="block h-full w-full select-none object-cover"
              />
            </picture>
          </motion.div>
        </div>
      )}

      {/* Gentle pendulum sway on the real golden tassel before interaction */}
      {showTasselSway && (
        <div
          aria-hidden="true"
          data-tassel-sway="active"
          className="pointer-events-none absolute inset-0"
        >
          {/* Soft ivory mask behind the hanging tassel (x 42.5%..57.5%, y 39.2%..50.8%) */}
          <div
            style={{
              left: "42.5%",
              top: "39.2%",
              width: "15%",
              height: "11.6%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 6px 2px #faebde",
            }}
            className="absolute rounded-md"
          />

          {/* Clipped original tassel swaying smoothly from the scroll-cord attachment point (50% 38.8%) */}
          <motion.div
            animate={
              pullOffset > 0
                ? { rotate: 0, y: pullOffset * 0.35 }
                : { rotate: [-2.4, 2.4, -2.4], y: 0 }
            }
            transition={
              pullOffset > 0
                ? { duration: 0.1 }
                : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
            }
            style={{
              clipPath: "inset(39.0% 42.5% 49.0% 42.5%)",
              transformOrigin: "50% 38.8%",
            }}
            className="absolute inset-0 will-change-transform"
          >
            <picture className="block h-full w-full">
              <source srcSet={ASSETS.calendarClosed.webpSrc} type="image/webp" />
              <img
                src={ASSETS.calendarClosed.src}
                alt=""
                width={ASSETS.calendarClosed.width}
                height={ASSETS.calendarClosed.height}
                draggable={false}
                className="block h-full w-full select-none object-cover"
              />
            </picture>
          </motion.div>
        </div>
      )}

      {/* Layer 2: Inline unrolling video (plays once, no controls, identical aspect ratio) */}
      {!videoError && (
        <video
          ref={videoRef}
          src={ASSETS.calendarVideo.src}
          poster={ASSETS.calendarVideo.poster}
          muted
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          onEnded={handleVideoEnded}
          onError={handleVideoError}
          aria-hidden={state !== "playing"}
          className={`pointer-events-none absolute inset-0 block h-full w-full object-cover transition-opacity duration-200 ${
            state === "playing" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Layer 3: Opened scroll image (permanent end state) */}
      <picture
        className={`absolute inset-0 block h-full w-full transition-opacity duration-500 ${
          state === "opened" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <source srcSet={ASSETS.calendarOpened.webpSrc} type="image/webp" />
        <img
          src={ASSETS.calendarOpened.src}
          alt={ASSETS.calendarOpened.alt}
          width={ASSETS.calendarOpened.width}
          height={ASSETS.calendarOpened.height}
          loading="lazy"
          draggable={false}
          className="block h-full w-full select-none object-cover"
        />
      </picture>

      {/* Interactive tassel tap / pull-down trigger (only while closed) */}
      {state === "closed" && (
        <button
          type="button"
          onClick={triggerReveal}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          aria-label="Tap or pull the golden tassel down to reveal the anniversary dates: 27th and 28th January, 2027"
          style={{
            left: "18%",
            top: "32%",
            width: "64%",
            height: "24%",
            touchAction: "none",
          }}
          className="group absolute flex cursor-grab flex-col items-center justify-end rounded-2xl pb-2 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a258] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf2e6]"
        >
          {/* Subtle animated downward chevron below "PULL TO REVEAL" */}
          <span
            aria-hidden="true"
            style={{ transform: `translateY(${pullOffset * 0.45}px)` }}
            className="animate-tassel-nudge mt-auto inline-flex items-center justify-center rounded-full bg-[#6f1d22]/10 p-1 text-[#7a1419] transition-colors group-hover:bg-[#c8a258]/25"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
      )}

      {/* Accessible status announcement when opened */}
      <div className="sr-only" aria-live="polite">
        {state === "opened"
          ? "Scroll opened: 27th and 28th January, 2027"
          : "Scroll closed. Activate to reveal dates."}
      </div>
    </section>
  );
}
