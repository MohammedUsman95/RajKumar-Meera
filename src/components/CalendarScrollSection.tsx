"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { ASSETS } from "@/lib/assets";

type ScrollState = "closed" | "playing" | "opened";

const PULL_THRESHOLD_PX = 24;
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Frame-by-frame verified timestamps for Unrolling_parchment_to_reveal_dates_c54d50cd_1080p.mp4 (6.016s):
 * - 00:00.65: Parchment begins unrolling after "Pull to reveal" (trigger flower-petal burst)
 * - 00:01.05–00:02.75: Reveal the gold ornamentation from top to bottom with the roll.
 */
const SCROLL_BURST_TIME_SEC = 0.25;
const DECOR_START_TIME_SEC = 1.05;

interface CalendarScrollSectionProps {
  onVideoPlayingChange?: (playing: boolean) => void;
  onScrollUnroll?: (origin: { x: number; y: number }) => void;
}

/**
 * Bespoke antique-gold floral inner border, small top crest ornament, and delicate
 * divider aligned precisely inside the opened parchment of
 * "Golden scroll reveals January 2027 dates-2.png" (941x1672):
 * - Inner parchment box: left 16.5%..83.2%, top 36.5%..71.8%
 * - "27th & 28th": y 44.4%..50.7%
 * - "January, 2027": y 55.1%..63.4%
 */
function ParchmentFloralDecor({ visible, opened }: { visible: boolean; opened: boolean }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      data-parchment-decor={visible ? "visible" : "hidden"}
      initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
      animate={{
        opacity: visible ? 1 : 0,
        clipPath: visible ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
      }}
      transition={{
        opacity: { duration: prefersReducedMotion ? 0 : 0.25 },
        clipPath: { duration: prefersReducedMotion || opened ? 0 : 1.7, ease: "linear" },
      }}
      style={{
        left: "17.6%",
        top: "37.6%",
        width: "64.8%",
        height: "33.2%",
      }}
      className="pointer-events-none absolute z-20"
    >
      <svg
        viewBox="0 0 610 555"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="parchment-gold-stroke"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#c9a259" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#b2863e" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#cfa963" stopOpacity="0.82" />
          </linearGradient>
        </defs>

        {/* Fine double antique-gold inner border */}
        <rect
          x="10"
          y="10"
          width="590"
          height="535"
          rx="4"
          stroke="url(#parchment-gold-stroke)"
          strokeWidth="2.3"
        />
        <rect
          x="20"
          y="20"
          width="570"
          height="515"
          rx="2"
          stroke="url(#parchment-gold-stroke)"
          strokeWidth="1.35"
          strokeOpacity="0.7"
        />

        {/* Four delicate antique-gold corner floral vines (mirrored symmetrically) */}
        {/* Top-left */}
        <g stroke="url(#parchment-gold-stroke)" strokeWidth="1.85" strokeLinecap="round">
          <path d="M22 68 C22 40, 40 22, 68 22" />
          <path d="M22 50 C34 46, 46 34, 50 22" strokeWidth="1" />
          <path d="M32 32 C38 28, 43 32, 38 38 C32 43, 28 38, 32 32 Z" fill="#c49c54" fillOpacity="0.45" />
          <circle cx="56" cy="29" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
          <circle cx="29" cy="56" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
        </g>
        {/* Top-right */}
        <g
          transform="translate(610 0) scale(-1 1)"
          stroke="url(#parchment-gold-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
        >
          <path d="M22 68 C22 40, 40 22, 68 22" />
          <path d="M22 50 C34 46, 46 34, 50 22" strokeWidth="1" />
          <path d="M32 32 C38 28, 43 32, 38 38 C32 43, 28 38, 32 32 Z" fill="#c49c54" fillOpacity="0.45" />
          <circle cx="56" cy="29" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
          <circle cx="29" cy="56" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
        </g>
        {/* Bottom-left */}
        <g
          transform="translate(0 555) scale(1 -1)"
          stroke="url(#parchment-gold-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
        >
          <path d="M22 68 C22 40, 40 22, 68 22" />
          <path d="M22 50 C34 46, 46 34, 50 22" strokeWidth="1" />
          <path d="M32 32 C38 28, 43 32, 38 38 C32 43, 28 38, 32 32 Z" fill="#c49c54" fillOpacity="0.45" />
          <circle cx="56" cy="29" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
          <circle cx="29" cy="56" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
        </g>
        {/* Bottom-right */}
        <g
          transform="translate(610 555) scale(-1 -1)"
          stroke="url(#parchment-gold-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
        >
          <path d="M22 68 C22 40, 40 22, 68 22" />
          <path d="M22 50 C34 46, 46 34, 50 22" strokeWidth="1" />
          <path d="M32 32 C38 28, 43 32, 38 38 C32 43, 28 38, 32 32 Z" fill="#c49c54" fillOpacity="0.45" />
          <circle cx="56" cy="29" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
          <circle cx="29" cy="56" r="2.2" fill="#c49c54" fillOpacity="0.65" stroke="none" />
        </g>

        {/* Small antique-gold floral ornament cleanly above "27th & 28th" (y ~ 56..86) */}
        <g stroke="url(#parchment-gold-stroke)" strokeWidth="1.8" strokeLinecap="round">
          <line x1="178" y1="68" x2="268" y2="68" strokeOpacity="0.65" />
          <line x1="342" y1="68" x2="432" y2="68" strokeOpacity="0.65" />
          {/* Central 3-petal lotus bud */}
          <path
            d="M305 46 C311 54, 311 66, 305 74 C299 66, 299 54, 305 46 Z"
            fill="#c49c54"
            fillOpacity="0.82"
          />
          <path
            d="M302 72 C292 67, 284 61, 282 54 C291 55, 298 61, 302 72 Z"
            fill="#c49c54"
            fillOpacity="0.7"
          />
          <path
            d="M308 72 C318 67, 326 61, 328 54 C319 55, 312 61, 308 72 Z"
            fill="#c49c54"
            fillOpacity="0.7"
          />
          <circle cx="274" cy="68" r="2.2" fill="#c49c54" fillOpacity="0.7" stroke="none" />
          <circle cx="336" cy="68" r="2.2" fill="#c49c54" fillOpacity="0.7" stroke="none" />
          <circle cx="172" cy="68" r="1.8" fill="#c49c54" fillOpacity="0.55" stroke="none" />
          <circle cx="438" cy="68" r="1.8" fill="#c49c54" fillOpacity="0.55" stroke="none" />
        </g>

        {/* Delicate filigree divider cleanly between "27th & 28th" and "January, 2027" (y ~ 256) */}
        <g stroke="url(#parchment-gold-stroke)" strokeWidth="1.6" strokeLinecap="round">
          <line x1="126" y1="256" x2="246" y2="256" strokeOpacity="0.72" />
          <line x1="364" y1="256" x2="484" y2="256" strokeOpacity="0.72" />
          <path d="M254 256 L260 251 L266 256 L260 261 Z" fill="#c49c54" fillOpacity="0.55" stroke="none" />
          <path d="M344 256 L350 251 L356 256 L350 261 Z" fill="#c49c54" fillOpacity="0.55" stroke="none" />
          <circle cx="118" cy="256" r="2" fill="#c49c54" fillOpacity="0.6" stroke="none" />
          <circle cx="492" cy="256" r="2" fill="#c49c54" fillOpacity="0.6" stroke="none" />
        </g>

        {/* Subtle bottom balance flourish below "January, 2027" (y ~ 486) */}
        <g stroke="url(#parchment-gold-stroke)" strokeWidth="1.8" strokeLinecap="round">
          <line x1="215" y1="486" x2="290" y2="486" strokeOpacity="0.55" />
          <line x1="320" y1="486" x2="395" y2="486" strokeOpacity="0.55" />
          <path d="M305 477 L312 486 L305 495 L298 486 Z" fill="#b68a3d" />
          <path
            d="M290 486 Q271 465 255 475 Q266 485 290 486 M320 486 Q339 465 355 475 Q344 485 320 486"
            fill="#c49c54"
            fillOpacity="0.55"
          />
          <path d="M290 486 Q268 502 250 493 M320 486 Q342 502 360 493" />
          <circle cx="207" cy="486" r="2.4" fill="#b68a3d" />
          <circle cx="403" cy="486" r="2.4" fill="#b68a3d" />
        </g>
      </svg>
    </motion.div>
  );
}

export function CalendarScrollSection({
  onVideoPlayingChange,
  onScrollUnroll,
}: CalendarScrollSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.16 });

  const [state, setState] = useState<ScrollState>("closed");
  const [showDecor, setShowDecor] = useState(false);
  const [entranceSettled, setEntranceSettled] = useState(false);
  const [pullOffset, setPullOffset] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const burstFiredRef = useRef(false);

  // Settle entrance slices cleanly so tassel sway activates promptly
  useEffect(() => {
    if (prefersReducedMotion) {
      setEntranceSettled(true);
      return;
    }
    if (!inView || entranceSettled) return;
    const timer = window.setTimeout(() => setEntranceSettled(true), 860);
    return () => window.clearTimeout(timer);
  }, [entranceSettled, inView, prefersReducedMotion]);

  const emitScrollBurst = useCallback(() => {
    if (burstFiredRef.current) return;
    burstFiredRef.current = true;
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    // Account for user's current scroll position via live viewport rect
    onScrollUnroll?.({
      x: rect.width * 0.5,
      y: rect.top + rect.height * 0.41,
    });
  }, [onScrollUnroll]);

  const finishOpened = useCallback(() => {
    setShowDecor(true);
    setState("opened");
    onVideoPlayingChange?.(false);
  }, [onVideoPlayingChange]);

  const triggerReveal = useCallback(() => {
    if (triggeredRef.current || state !== "closed") return;
    triggeredRef.current = true;
    setEntranceSettled(true);
    setPullOffset(0);

    // Reduced motion or video unavailable: reveal immediately and fire fallback burst (respects reduced motion inside PetalBurstLayer)
    if (prefersReducedMotion || videoError) {
      emitScrollBurst();
      finishOpened();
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
          emitScrollBurst();
          finishOpened();
        });
      }
    } else {
      emitScrollBurst();
      finishOpened();
    }
  }, [
    emitScrollBurst,
    finishOpened,
    onVideoPlayingChange,
    prefersReducedMotion,
    state,
    videoError,
  ]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!burstFiredRef.current && video.currentTime >= SCROLL_BURST_TIME_SEC) {
      emitScrollBurst();
    }
    if (!showDecor && video.currentTime >= DECOR_START_TIME_SEC) {
      setShowDecor(true);
    }
  }, [emitScrollBurst, showDecor]);

  const handleVideoEnded = useCallback(() => {
    emitScrollBurst();
    finishOpened();
  }, [emitScrollBurst, finishOpened]);

  const handleVideoError = useCallback(() => {
    setVideoError(true);
    if (state === "playing") {
      emitScrollBurst();
      finishOpened();
    }
  }, [emitScrollBurst, finishOpened, state]);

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
      className="invitation-frame relative block w-full overflow-hidden bg-[#f8ecdf]"
      style={{
        aspectRatio: `${ASSETS.calendarClosed.width} / ${ASSETS.calendarClosed.height}`,
      }}
    >
      {/* Layer 1: Closed parchment scroll (partitioned during entrance so no flat patch sits over damask) */}
      {state === "closed" && showEntrance ? (
        <div className="relative h-full w-full">
          {/* Anchored outer embossed border & lower field */}
          <div
            style={{ clipPath: "inset(0% 0% 79% 0%)" }}
            className="absolute inset-0"
          >
            <picture className="block h-full w-full">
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
          </div>
          <div
            style={{ clipPath: "inset(55% 0% 0% 0%)" }}
            className="absolute inset-0"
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
          </div>
          <div
            style={{ clipPath: "inset(21% 91.5% 45% 0%)" }}
            className="absolute inset-0"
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
          </div>
          <div
            style={{ clipPath: "inset(21% 0% 45% 91.5%)" }}
            className="absolute inset-0"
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
          </div>

          {/* Heading soft fade-in */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.65, delay: 0, ease: SMOOTH_EASE }}
            style={{ clipPath: "inset(21% 8.5% 68.2% 8.5%)" }}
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

          {/* Closed scroll and tassel subtle entrance */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={
              inView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 18, scale: 0.98 }
            }
            transition={{ duration: 0.68, delay: 0.14, ease: SMOOTH_EASE }}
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
      ) : (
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
      )}

      {/* Gentle pendulum sway on the real golden tassel before interaction */}
      {showTasselSway && (
        <div
          aria-hidden="true"
          data-tassel-sway="active"
          className="pointer-events-none absolute inset-0"
        >
          <div
            style={{
              left: "43%",
              top: "39.3%",
              width: "14%",
              height: "11.2%",
              backgroundColor: "#faebde",
              boxShadow: "0 0 6px 2px #faebde",
            }}
            className="absolute rounded-md"
          />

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
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          onTimeUpdate={handleTimeUpdate}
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

      {/* The ornaments follow the unrolling parchment. */}
      <ParchmentFloralDecor visible={showDecor} opened={state === "opened"} />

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
          className="group absolute z-30 flex cursor-grab flex-col items-center justify-end rounded-2xl pb-2 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a258] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf2e6]"
        >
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

      <div className="sr-only" aria-live="polite">
        {state === "opened"
          ? "Scroll opened: 27th and 28th January, 2027"
          : "Scroll closed. Activate to reveal dates."}
      </div>
    </section>
  );
}
