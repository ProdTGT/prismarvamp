"use client";

import { useEffect, useRef, useState } from "react";
import { AGENCY_IMG } from "./prismaAgencyAssets";
import { NEW_YEAR_HERO_VIDEO, NEW_YEAR_HERO_VIDEO_ENABLED } from "./seasonalHero";

/**
 * Hero media layer. When New Year mode is on, plays a muted looping video
 * with the original photo as poster/fallback. Flip the seasonal flag to
 * restore the still image only.
 */
export default function AgencyHeroBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!NEW_YEAR_HERO_VIDEO_ENABLED) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const shell = shellRef.current;
    if (!shell) return;

    const play = () => {
      const v = videoRef.current;
      if (v) void v.play().catch(() => undefined);
    };
    const pause = () => {
      const v = videoRef.current;
      if (v && !v.paused) v.pause();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setActive(true);
          // play after React attaches src on next paint
          requestAnimationFrame(() => requestAnimationFrame(play));
        } else {
          pause();
        }
      },
      { rootMargin: "80px 0px", threshold: 0.12 },
    );
    io.observe(shell);

    const onVis = () => {
      if (document.hidden) pause();
      else if (!reduced.matches) play();
    };
    document.addEventListener("visibilitychange", onVis);

    const onMotion = () => {
      if (reduced.matches) {
        setActive(false);
        pause();
      }
    };
    reduced.addEventListener("change", onMotion);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener("change", onMotion);
    };
  }, []);

  const poster = NEW_YEAR_HERO_VIDEO.poster || AGENCY_IMG.heroPhoto;

  return (
    <div ref={shellRef} className="absolute inset-0 overflow-hidden rounded-2xl sm:rounded-[25px]">
      {/* Original still — always present so the hero never flashes empty */}
      <img
        alt=""
        src={poster}
        className="size-full object-cover object-center"
        fetchPriority="high"
        decoding="async"
      />

      {NEW_YEAR_HERO_VIDEO_ENABLED && active ? (
        <video
          ref={videoRef}
          className="pointer-events-none absolute inset-0 size-full object-cover object-center"
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          aria-hidden
          src={NEW_YEAR_HERO_VIDEO.src}
        />
      ) : null}
    </div>
  );
}
