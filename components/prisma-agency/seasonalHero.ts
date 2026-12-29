import { AGENCY_IMG } from "./prismaAgencyAssets";

/**
 * New Year hero video overlay.
 * Set `NEW_YEAR_HERO_VIDEO_ENABLED` to `false` after the season to restore
 * the original still hero photo with no other code changes.
 */
export const NEW_YEAR_HERO_VIDEO_ENABLED = true;

export const NEW_YEAR_HERO_VIDEO = {
  /** Lightweight seasonal clip (~2.7MB). */
  src: "/agency/seasonal/new-year-2027-hero.mp4",
  /** Original hero art — used as poster + fallback when video is off/disabled. */
  poster: AGENCY_IMG.heroPhoto,
} as const;
