"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ASSETS } from "@/lib/assets";
import {
  BackgroundMusic,
  type BackgroundMusicHandle,
} from "./BackgroundMusic";
import { CalendarScrollSection } from "./CalendarScrollSection";
import { CountdownSection } from "./CountdownSection";
import { FloatingPetals, type PetalSectionMode } from "./FloatingPetals";
import { GoldenCoupleSection } from "./GoldenCoupleSection";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";
import { MainInvitationSection } from "./MainInvitationSection";
import { INVITATION_WIDTH_CSS, OpeningCover } from "./OpeningCover";
import { PetalBurstLayer, type BurstEvent } from "./PetalBurst";
import { VenueSection } from "./VenueSection";

const OBSERVED_SECTION_IDS: readonly Exclude<PetalSectionMode, "cover">[] = [
  "main-invitation",
  "mark-your-calendar",
  "countdown",
  "celebrations",
  "golden-couple",
  "venue-details",
  "closing",
];

const CELEBRATION_FRAME = { top: 6.5, right: 7.4, bottom: 10.8, left: 7.4 } as const;

/**
 * Section 5 — Two Days of Celebration ("Golden Anniversary Event Schedule.png", 941x1672):
 * Reveals events in sequence, each photo followed by its details:
 * Heading -> Mehendi photo -> Mehendi details -> Divider -> Dadi Maa photo -> Dadi Mangalpaath details.
 */
const CELEBRATION_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "celebration-heading",
    top: 6.5,
    right: 7.4,
    bottom: 77.8,
    left: 7.4,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "mehendi-photo",
    top: 22.2,
    right: 51.4,
    bottom: 45.2,
    left: 7.4,
    initialX: -20,
    delay: 0.12,
    duration: 0.7,
  },
  {
    id: "mehendi-details",
    top: 22.2,
    right: 7.4,
    bottom: 45.2,
    left: 48.6,
    initialX: 20,
    delay: 0.24,
    duration: 0.7,
  },
  {
    id: "celebration-divider",
    top: 54.8,
    right: 7.4,
    bottom: 41.8,
    left: 7.4,
    initialY: 10,
    delay: 0.32,
    duration: 0.55,
  },
  {
    id: "dadi-maa-photo",
    top: 58.2,
    right: 7.4,
    bottom: 10.8,
    left: 49.2,
    initialX: 20,
    delay: 0.38,
    duration: 0.7,
  },
  {
    id: "mangalpaath-details",
    top: 58.2,
    right: 50.8,
    bottom: 10.8,
    left: 7.4,
    initialX: -20,
    delay: 0.5,
    duration: 0.7,
  },
];

const CLOSING_FRAME = { top: 16.5, right: 12, bottom: 24, left: 12 } as const;

/**
 * Section 8 — Closing ("Golden Jubilee Closing Invitation Card.png", 1122x1402):
 * "With love," -> supporting message -> "The Tulsyan Family".
 */
const CLOSING_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "closing-heading",
    top: 16.5,
    right: 12,
    bottom: 62,
    left: 12,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "closing-message",
    top: 38,
    right: 12,
    bottom: 37,
    left: 12,
    initialY: 16,
    delay: 0.16,
    duration: 0.7,
  },
  {
    id: "closing-family",
    top: 63,
    right: 12,
    bottom: 24,
    left: 12,
    initialY: 14,
    delay: 0.32,
    duration: 0.7,
  },
];

export function InvitationExperience() {
  const [isOpened, setIsOpened] = useState(false);
  const [isRevealActive, setIsRevealActive] = useState(false);
  const [openedViaVideo, setOpenedViaVideo] = useState(false);
  const [isOpeningActive, setIsOpeningActive] = useState(false);
  const [isCalendarVideoPlaying, setIsCalendarVideoPlaying] = useState(false);
  const [visibleSection, setVisibleSection] =
    useState<Exclude<PetalSectionMode, "cover">>("main-invitation");
  const [bursts, setBursts] = useState<BurstEvent[]>([]);

  const ratiosRef = useRef<Map<string, number>>(new Map());
  const firedBurstsRef = useRef<Set<string>>(new Set());
  const musicRef = useRef<BackgroundMusicHandle | null>(null);

  // Ensure a page refresh always starts cleanly at Main Invitation underneath the closed cover
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!isOpened) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [isOpened]);

  // Lock vertical scrolling until the opening crossfade has completely finished
  useEffect(() => {
    if (!isOpened) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  // Lightweight IntersectionObserver to track dominant section for the persistent petal layer
  useEffect(() => {
    if (!isOpened) return;

    const elements = OBSERVED_SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = ratiosRef.current;
    ratios.clear();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }
        let bestId: Exclude<PetalSectionMode, "cover"> | null = null;
        let bestRatio = 0;
        for (const id of OBSERVED_SECTION_IDS) {
          const r = ratios.get(id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        }
        if (bestId && bestRatio > 0.12) {
          setVisibleSection((prev) => (prev === bestId ? prev : bestId));
        }
      },
      { threshold: [0, 0.15, 0.35, 0.55, 0.75] }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      ratios.clear();
    };
  }, [isOpened]);

  const triggerBurstOnce = useCallback(
    (id: string, origin: { x: number; y: number }) => {
      if (firedBurstsRef.current.has(id)) return;
      firedBurstsRef.current.add(id);
      setBursts((prev) => [
        ...prev,
        { id, originX: origin.x, originY: origin.y },
      ]);
    },
    []
  );

  const handleBurstComplete = useCallback((id: string) => {
    setBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const handleOpeningStart = useCallback(() => {
    setIsOpeningActive(true);
    musicRef.current?.startFromGesture();
  }, []);

  const handleSealRelease = useCallback(
    (origin: { x: number; y: number }) => {
      triggerBurstOnce("wax-seal-release", origin);
    },
    [triggerBurstOnce]
  );

  const handleRevealBegin = useCallback((usedVideo: boolean) => {
    setOpenedViaVideo(usedVideo);
    setIsRevealActive(true);
  }, []);

  const handleOpened = useCallback((usedVideo: boolean) => {
    setIsOpeningActive(false);
    setOpenedViaVideo(usedVideo);
    setIsRevealActive(true);
    setIsOpened(true);
    setVisibleSection("main-invitation");
  }, []);

  const handleCalendarScrollUnroll = useCallback(
    (origin: { x: number; y: number }) => {
      triggerBurstOnce("calendar-scroll-unroll", origin);
    },
    [triggerBurstOnce]
  );

  const petalMode: PetalSectionMode = isOpened ? visibleSection : "cover";
  const hidePetals = isOpeningActive || isCalendarVideoPlaying;

  return (
    <div className="relative flex min-h-dvh w-full justify-center overflow-x-hidden">
      {/* Background instrumental music (trimmed to start where the music begins) */}
      <BackgroundMusic ref={musicRef} />

      {/* Gentle persistent background floating petals (hidden during video playback) */}
      <FloatingPetals sectionMode={petalMode} hidden={hidePetals} />

      {/* Generous celebration petal bursts (z-70, stays visible above videos & artwork) */}
      <PetalBurstLayer
        bursts={bursts}
        onBurstComplete={handleBurstComplete}
      />

      {/* Section 1 — Opening Invitation (Closed Wax Seal Cover + Real Opening Video) */}
      <OpeningCover
        isOpened={isOpened}
        onOpeningStart={handleOpeningStart}
        onSealRelease={handleSealRelease}
        onRevealBegin={handleRevealBegin}
        onOpened={handleOpened}
      />

      {/* Centered mobile-first invitation column (100vw on mobile, 480px centered on desktop) */}
      <main
        aria-hidden={!isOpened}
        style={{ width: INVITATION_WIDTH_CSS }}
        className="relative flex flex-col bg-[#fbf2e6] shadow-[0_0_60px_rgba(0,0,0,0.55)]"
      >
        {/* Section 2 — Main Invitation */}
        <MainInvitationSection
          revealActive={isRevealActive}
          isOpened={isOpened}
          openedViaVideo={openedViaVideo}
        />

        {/* Section 3 — Mark Your Calendar (Interactive Scroll + Swaying Tassel + Floral Parchment Decor) */}
        <CalendarScrollSection
          onVideoPlayingChange={setIsCalendarVideoPlaying}
          onScrollUnroll={handleCalendarScrollUnroll}
        />

        {/* Section 4 — Live Countdown */}
        <CountdownSection />

        {/* Section 5 — Two Days of Celebration (Photo -> Details for each event in sequence) */}
        <LayeredArtworkSection
          id="celebrations"
          asset={ASSETS.celebrationSchedule}
          backdropTone="#f8ecdf"
          frameBorders={CELEBRATION_FRAME}
          regions={CELEBRATION_REGIONS}
          ariaLabel="Two days of celebration — Mehendi Carnival and Dadi Mangalpaath"
        >
          <div className="sr-only">
            <h2>Two days of celebration</h2>
            <article>
              <h3>Mehendi Carnival</h3>
              <p>27th January, 2027 · 1 PM onwards</p>
              <p>Narayani Niwas, Raza Bazar, Basti</p>
            </article>
            <article>
              <h3>Dadi Mangalpaath</h3>
              <p>28th January, 2027 · 11 AM onwards</p>
              <p>Tridev Mandir, Basti</p>
            </article>
          </div>
        </LayeredArtworkSection>

        {/* Section 6 — The Golden Couple */}
        <GoldenCoupleSection />

        {/* Section 7 — Venue Details with Directions & Telephone Overlays */}
        <VenueSection />

        {/* Section 8 — Closing (With love -> Message -> The Tulsyan Family) */}
        <LayeredArtworkSection
          id="closing"
          asset={ASSETS.closing}
          backdropTone="#6f2625"
          frameBorders={CLOSING_FRAME}
          regions={CLOSING_REGIONS}
          className="bg-[#5c161a]"
          ariaLabel="Closing message from The Tulsyan Family"
        >
          {/* Warm candlelight glow softly breathing behind the closing message */}
          <div
            aria-hidden="true"
            className="animate-warm-glow pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,194,122,0.22)_0%,rgba(232,194,122,0.06)_52%,transparent_76%)]"
          />
          <div className="sr-only">
            <p>With love,</p>
            <p>
              As we celebrate this beautiful milestone, your presence and
              blessings would make the occasion even more special.
            </p>
            <p>The Tulsyan Family</p>
          </div>
        </LayeredArtworkSection>
      </main>
    </div>
  );
}
