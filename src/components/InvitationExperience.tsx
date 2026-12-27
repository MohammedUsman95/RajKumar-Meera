"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ASSETS } from "@/lib/assets";
import { CalendarScrollSection } from "./CalendarScrollSection";
import { CountdownSection } from "./CountdownSection";
import { FloatingPetals, type PetalSectionMode } from "./FloatingPetals";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";
import { MainInvitationSection } from "./MainInvitationSection";
import { INVITATION_WIDTH_CSS, OpeningCover } from "./OpeningCover";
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

/**
 * Section 5 — Two Days of Celebration ("Golden Anniversary Event Schedule.png", 941x1672):
 * Clean non-overlapping vertical splits measured at x=48.5% (Mehendi) and x=49.1% (Dadi).
 */
const CELEBRATION_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "celebration-heading",
    top: 6.5,
    right: 12,
    bottom: 78.5,
    left: 12,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "mehendi-photo",
    top: 22.2,
    right: 51.4,
    bottom: 45.4,
    left: 7.4,
    initialX: -20,
    delay: 0.1,
    duration: 0.7,
  },
  {
    id: "mehendi-details",
    top: 22.2,
    right: 7.4,
    bottom: 45.4,
    left: 48.8,
    initialX: 20,
    delay: 0.2,
    duration: 0.7,
  },
  {
    id: "celebration-divider",
    top: 54.8,
    right: 16,
    bottom: 41.8,
    left: 16,
    initialY: 10,
    delay: 0.26,
    duration: 0.55,
  },
  {
    id: "mangalpaath-details",
    top: 58.2,
    right: 50.8,
    bottom: 10.8,
    left: 7.4,
    initialX: -20,
    delay: 0.32,
    duration: 0.7,
  },
  {
    id: "dadi-maa-photo",
    top: 58.2,
    right: 7.4,
    bottom: 10.8,
    left: 49.4,
    initialX: 20,
    delay: 0.42,
    duration: 0.7,
  },
];

/**
 * Section 6 — The Golden Couple ("Introducing the golden couple.png", 941x1672):
 * - Heading ("Introducing THE GOLDEN COUPLE"): y 7.5%..24.4%
 * - Oval portrait (original photograph preserved intact): x 20%..80%, y 24.4%..72.4%, scale 0.97 -> 1
 * - Supporting paragraph: y 72.6%..88.2%
 */
const GOLDEN_COUPLE_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "couple-heading",
    top: 7.5,
    right: 12,
    bottom: 75.6,
    left: 12,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "couple-portrait",
    top: 24.4,
    right: 19.5,
    bottom: 27.6,
    left: 19.5,
    initialScale: 0.97,
    delay: 0.14,
    duration: 0.75,
    transformOrigin: "50% 48.5%",
  },
  {
    id: "couple-paragraph",
    top: 72.6,
    right: 11,
    bottom: 11.8,
    left: 11,
    initialY: 16,
    delay: 0.28,
    duration: 0.7,
  },
];

/**
 * Section 8 — Closing ("Golden Jubilee Closing Invitation Card.png", 1122x1402):
 * - "With love," + floral ornament: y 16.5%..36.5%
 * - Supporting message: y 38%..62%
 * - Divider + "The Tulsyan Family": y 63%..76%
 */
const CLOSING_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "closing-heading",
    top: 16.5,
    right: 16,
    bottom: 63.5,
    left: 16,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "closing-message",
    top: 38,
    right: 12,
    bottom: 38,
    left: 12,
    initialY: 16,
    delay: 0.14,
    duration: 0.7,
  },
  {
    id: "closing-family",
    top: 63,
    right: 16,
    bottom: 24,
    left: 16,
    initialY: 14,
    delay: 0.28,
    duration: 0.7,
  },
];

export function InvitationExperience() {
  const [isOpened, setIsOpened] = useState(false);
  const [openedViaVideo, setOpenedViaVideo] = useState(false);
  const [isOpeningActive, setIsOpeningActive] = useState(false);
  const [isCalendarVideoPlaying, setIsCalendarVideoPlaying] = useState(false);
  const [visibleSection, setVisibleSection] =
    useState<Exclude<PetalSectionMode, "cover">>("main-invitation");

  const ratiosRef = useRef<Map<string, number>>(new Map());

  // Lock vertical scrolling while the wax seal cover or opening video is active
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

  const handleOpeningStart = useCallback(() => {
    setIsOpeningActive(true);
  }, []);

  const handleOpened = useCallback((usedVideo: boolean) => {
    setIsOpeningActive(false);
    setOpenedViaVideo(usedVideo);
    setIsOpened(true);
    setVisibleSection("main-invitation");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const petalMode: PetalSectionMode = isOpened ? visibleSection : "cover";
  const hidePetals = isOpeningActive || isCalendarVideoPlaying;

  return (
    <div className="relative flex min-h-dvh w-full justify-center overflow-x-hidden">
      {/* Single persistent floating flower petal layer confined to the invitation container */}
      <FloatingPetals sectionMode={petalMode} hidden={hidePetals} />

      {/* Section 1 — Opening Invitation (Closed Wax Seal Cover + Real Opening Video) */}
      <OpeningCover
        isOpened={isOpened}
        onOpeningStart={handleOpeningStart}
        onOpened={handleOpened}
      />

      {/* Centered mobile-first invitation column matching the opening cover's exact viewport-fit width */}
      <main
        aria-hidden={!isOpened}
        style={{ width: INVITATION_WIDTH_CSS }}
        className="relative flex flex-col bg-[#fbf2e6] shadow-[0_0_60px_rgba(0,0,0,0.55)]"
      >
        {/* Section 2 — Main Invitation */}
        <MainInvitationSection
          isOpened={isOpened}
          openedViaVideo={openedViaVideo}
        />

        {/* Section 3 — Mark Your Calendar (Interactive Scroll + Swaying Tassel + Video Reveal) */}
        <CalendarScrollSection
          onVideoPlayingChange={setIsCalendarVideoPlaying}
        />

        {/* Section 4 — Live Countdown */}
        <CountdownSection />

        {/* Section 5 — Two Days of Celebration (Alternating Left/Right Staggered Reveal) */}
        <LayeredArtworkSection
          id="celebrations"
          asset={ASSETS.celebrationSchedule}
          maskTone="#faebde"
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

        {/* Section 6 — The Golden Couple (Heading -> Scale 0.97..1 Portrait -> Paragraph) */}
        <LayeredArtworkSection
          id="golden-couple"
          asset={ASSETS.goldenCouple}
          maskTone="#faebde"
          regions={GOLDEN_COUPLE_REGIONS}
          ariaLabel="Introducing the Golden Couple — Meera and Rajkumar"
        >
          <div className="sr-only">
            <h2>Introducing THE GOLDEN COUPLE</h2>
            <p>
              Meet Meera and Rajkumar, who have spent 50 beautiful years
              building a life together, creating countless memories and filling
              their family&apos;s lives with endless love, warmth and happiness.
            </p>
          </div>
        </LayeredArtworkSection>

        {/* Section 7 — Venue Details with Directions & Telephone Overlays */}
        <VenueSection />

        {/* Section 8 — Closing (With love -> Message -> The Tulsyan Family) */}
        <LayeredArtworkSection
          id="closing"
          asset={ASSETS.closing}
          maskTone="#722826"
          regions={CLOSING_REGIONS}
          className="bg-[#5c161a]"
          ariaLabel="Closing message from The Tulsyan Family"
        >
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
