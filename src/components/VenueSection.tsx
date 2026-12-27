"use client";

import React from "react";
import { ASSETS, EVENT_CONFIG } from "@/lib/assets";
import { ClickableOverlay } from "./ClickableOverlay";
import {
  LayeredArtworkSection,
  type ArtworkRegion,
} from "./LayeredArtworkSection";

/**
 * Sequential venue reveal regions measured from
 * "Ivory Damask Venue Details Invitation.png" (1122x1402):
 * - Heading ("Venue details"): y 7.5%..21.5%
 * - Venue Block 1 (Mehendi Carnival + address + Get directions): y 24%..44.5%
 * - Divider + Venue Block 2 (Dadi Mangalpaath + address + Get directions): y 45%..70.5%
 * - Divider + Reach out contacts: y 71%..93.5%
 */
const VENUE_FRAME = { top: 7.5, right: 12, bottom: 6.5, left: 12 } as const;

const VENUE_REGIONS: readonly ArtworkRegion[] = [
  {
    id: "venue-heading",
    top: 7.5,
    right: 12,
    bottom: 76,
    left: 12,
    initialY: 16,
    delay: 0,
    duration: 0.65,
  },
  {
    id: "venue-mehendi",
    top: 24,
    right: 12,
    bottom: 55,
    left: 12,
    initialY: 18,
    delay: 0.14,
    duration: 0.65,
  },
  {
    id: "venue-mangalpaath",
    top: 45,
    right: 12,
    bottom: 29,
    left: 12,
    initialY: 18,
    delay: 0.28,
    duration: 0.65,
  },
  {
    id: "venue-contacts",
    top: 71,
    right: 12,
    bottom: 6.5,
    left: 12,
    initialY: 14,
    delay: 0.4,
    duration: 0.65,
  },
];

export function VenueSection() {
  return (
    <LayeredArtworkSection
      id="venue-details"
      asset={ASSETS.venueDetails}
      backdropTone="#f8ecdf"
      frameBorders={VENUE_FRAME}
      regions={VENUE_REGIONS}
      ariaLabel="Venue details and contact numbers"
    >
      {/* Subtle gold light sheen across both Get directions pills */}
      <div
        aria-hidden="true"
        style={{ left: "28.88%", top: "37.87%", width: "42.16%", height: "5.56%" }}
        className="pointer-events-none absolute overflow-hidden rounded-full"
      >
        <span className="animate-btn-shimmer block h-full w-1/2 bg-gradient-to-r from-transparent via-[#f6e0b3]/45 to-transparent" />
      </div>
      <div
        aria-hidden="true"
        style={{ left: "28.88%", top: "63.62%", width: "42.16%", height: "5.71%" }}
        className="pointer-events-none absolute overflow-hidden rounded-full"
      >
        <span
          style={{ animationDelay: "1.6s" }}
          className="animate-btn-shimmer block h-full w-1/2 bg-gradient-to-r from-transparent via-[#f6e0b3]/45 to-transparent"
        />
      </div>

      {/* Mehendi Carnival — Get directions */}
      <ClickableOverlay
        href={EVENT_CONFIG.venues.mehendi.mapsUrl}
        label={`Get directions to ${EVENT_CONFIG.venues.mehendi.name} at ${EVENT_CONFIG.venues.mehendi.address} (opens in new tab)`}
        left="28.88%"
        top="37.87%"
        width="42.16%"
        height="5.56%"
        external
        pressFeedback
        roundedClass="rounded-full"
      />

      {/* Dadi Mangalpaath — Get directions */}
      <ClickableOverlay
        href={EVENT_CONFIG.venues.mangalpaath.mapsUrl}
        label={`Get directions to ${EVENT_CONFIG.venues.mangalpaath.name} at ${EVENT_CONFIG.venues.mangalpaath.address} (opens in new tab)`}
        left="28.88%"
        top="63.62%"
        width="42.16%"
        height="5.71%"
        external
        pressFeedback
        roundedClass="rounded-full"
      />

      {/* Contact number 1: 9839561940 */}
      <ClickableOverlay
        href={EVENT_CONFIG.contacts[0].href}
        label={`Call ${EVENT_CONFIG.contacts[0].label}`}
        left="31%"
        top="81.8%"
        width="38%"
        height="4.5%"
        roundedClass="rounded-md"
      />

      {/* Contact number 2: 9628101201 */}
      <ClickableOverlay
        href={EVENT_CONFIG.contacts[1].href}
        label={`Call ${EVENT_CONFIG.contacts[1].label}`}
        left="31%"
        top="86.9%"
        width="38%"
        height="4.5%"
        roundedClass="rounded-md"
      />
    </LayeredArtworkSection>
  );
}
