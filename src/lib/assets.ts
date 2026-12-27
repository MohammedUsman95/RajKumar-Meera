export interface ImageAsset {
  /** Exact original filename in public/assets/ */
  src: string;
  /** High-clarity WebP variant in public/assets/ */
  webpSrc: string;
  width: number;
  height: number;
  alt: string;
}

export interface VideoAsset {
  src: string;
  poster: string;
  width: number;
  height: number;
}

const assetPath = (filename: string) =>
  `/assets/${encodeURIComponent(filename)}`;

const webpPath = (filename: string) =>
  `/assets/${encodeURIComponent(filename.replace(/\.[^.]+$/, ".webp"))}`;

export const ASSETS = {
  openingCover: {
    src: assetPath("Elegant closed invitation with gold wax seal.png"),
    webpSrc: webpPath("Elegant closed invitation with gold wax seal.png"),
    width: 941,
    height: 1672,
    alt: "Closed burgundy invitation envelope with gold wax seal reading Tap to Open",
  } satisfies ImageAsset,

  /** Exact decoded first frame of Opening_red_invitation_card_0e4750eb.mp4 for zero color shift. */
  openingVideoFirstFrame: {
    src: assetPath("opening-video-first-frame.png"),
    webpSrc: webpPath("opening-video-first-frame.png"),
    width: 720,
    height: 1280,
    alt: "Closed burgundy invitation envelope with gold wax seal reading Tap to Open",
  } satisfies ImageAsset,

  /** Newly supplied wax seal opening animation video (720x1280, 9:16). */
  openingVideo: {
    src: assetPath("Opening_red_invitation_card_0e4750eb.mp4"),
    poster: webpPath("opening-video-first-frame.png"),
    width: 720,
    height: 1280,
  } satisfies VideoAsset,

  /** Final Golden Ganesha 50th anniversary invitation (older invitation intentionally ignored). */
  mainInvitation: {
    src: assetPath("Golden Ganesha 50th anniversary invitation.png"),
    webpSrc: webpPath("Golden Ganesha 50th anniversary invitation.png"),
    width: 941,
    height: 1672,
    alt: "With the blessings of Dadi Maa, Meera & Rajkumar warmly invite you to join them for their 50th Wedding Anniversary celebrations",
  } satisfies ImageAsset,

  calendarClosed: {
    src: assetPath("Mark your calendar scroll-1.png"),
    webpSrc: webpPath("Mark your calendar scroll-1.png"),
    width: 941,
    height: 1672,
    alt: "Mark your calendar — closed golden parchment scroll with tassel. Pull or tap to reveal the dates.",
  } satisfies ImageAsset,

  calendarVideo: {
    src: assetPath("Unrolling_parchment_to_reveal_dates_c54d50cd_1080p.mp4"),
    poster: webpPath("Mark your calendar scroll-1.png"),
    width: 1080,
    height: 1920,
  } satisfies VideoAsset,

  calendarOpened: {
    src: assetPath("Golden scroll reveals January 2027 dates-2.png"),
    webpSrc: webpPath("Golden scroll reveals January 2027 dates-2.png"),
    width: 941,
    height: 1672,
    alt: "Mark your calendar — opened golden parchment scroll revealing 27th & 28th January, 2027",
  } satisfies ImageAsset,

  countdown: {
    src: assetPath("Golden Anniversary Countdown in Burgundy and Gold.png"),
    webpSrc: webpPath("Golden Anniversary Countdown in Burgundy and Gold.png"),
    width: 1536,
    height: 1024,
    alt: "The celebrations begin in — live countdown to 27th January 2027",
  } satisfies ImageAsset,

  celebrationSchedule: {
    src: assetPath("Golden Anniversary Event Schedule.png"),
    webpSrc: webpPath("Golden Anniversary Event Schedule.png"),
    width: 941,
    height: 1672,
    alt: "Two days of celebration: Mehendi Carnival on 27th January 2027 at 1 PM onwards at Narayani Niwas, Raza Bazar, Basti; and Dadi Mangalpaath on 28th January 2027 at 11 AM onwards at Tridev Mandir, Basti",
  } satisfies ImageAsset,

  goldenCouple: {
    src: assetPath("Introducing the golden couple-new.jpg"),
    webpSrc: webpPath("Introducing the golden couple-new.jpg"),
    width: 941,
    height: 1672,
    alt: "Introducing the Golden Couple — portrait of Meera and Rajkumar celebrating 50 beautiful years together",
  } satisfies ImageAsset,

  /**
   * Optional replacement artwork for Section 6 with the paragraph text removed
   * (region x: 11%–87%, y: 72%–89% keeping the ivory damask texture intact).
   * When supplied, GoldenCoupleSection renders real HTML Source Serif 4 copy over it.
   */
  goldenCoupleClean: null as ImageAsset | null,

  venueDetails: {
    src: assetPath("Ivory Damask Venue Details Invitation.png"),
    webpSrc: webpPath("Ivory Damask Venue Details Invitation.png"),
    width: 1122,
    height: 1402,
    alt: "Venue details for Mehendi Carnival at Narayani Niwas, Raza Bazar, Basti and Dadi Mangalpaath at Tridev Mandir, Basti, with contact numbers 9839561940 and 9628101201",
  } satisfies ImageAsset,

  closing: {
    src: assetPath("Golden Jubilee Closing Invitation Card.png"),
    webpSrc: webpPath("Golden Jubilee Closing Invitation Card.png"),
    width: 1122,
    height: 1402,
    alt: "With love, as we celebrate this beautiful milestone, your presence and blessings would make the occasion even more special. The Tulsyan Family.",
  } satisfies ImageAsset,

  /** Background instrumental song for the invitation (trimmed to start right where the music begins). */
  backgroundAudio: assetPath("anniversary-music.mp3") as string | null,
} as const;

export const EVENT_CONFIG = {
  countdownTargetIso: "2027-01-27T13:00:00+05:30",
  venues: {
    mehendi: {
      name: "Mehendi Carnival",
      address: "Narayani Niwas, Raza Bazar, Basti",
      mapsUrl: "https://maps.app.goo.gl/aZaG6dSJEB8XTgjA6",
    },
    mangalpaath: {
      name: "Dadi Mangalpaath",
      address: "Tridev Mandir, Basti",
      mapsUrl: "https://maps.app.goo.gl/tK8gv2AnRa3SZ6cB6?g_st=ac",
    },
  },
  contacts: [
    { label: "9839561940", href: "tel:9839561940" },
    { label: "9628101201", href: "tel:9628101201" },
  ],
} as const;
