"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NEW_YEAR_HERO_VIDEO, NEW_YEAR_HERO_VIDEO_ENABLED } from "./seasonalHero";

/**
 * Hero media layer. When New Year mode is on, the fireworks poster paints
 * immediately and the muted looping video is in the DOM from first render
 * so it can start without flashing the old still. Flip the seasonal flag
 * to restore the original photo only.
 */
export default function AgencyHeroBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  const seasonal = NEW_YEAR_HERO_VIDEO_ENABLED;
  const stillSrc = seasonal ? NEW_YEAR_HERO_VIDEO.poster : NEW_YEAR_HERO_VIDEO.original;

  const revealVideo = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setVideoReady(true);
  }, []);

  useEffect(() => {
    if (!seasonal) return;

    const video = videoRef.current;
    const shell = shellRef.current;
    if (!video || !shell) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;

    const play = () => {
      if (reduced.matches || !inView || document.hidden) return;
      void video.play().then(revealVideo).catch(() => {
        if (video.readyState >= 2) revealVideo();
      });
    };
    const pause = () => {
      if (!video.paused) video.pause();
    };

    const syncMotion = () => {
      if (reduced.matches) {
        setVideoReady(false);
        pause();
      } else if (video.readyState >= 2) {
        revealVideo();
        play();
      }
    };

    // Show the first decoded frame even if autoplay is momentarily blocked.
    if (video.readyState >= 2) revealVideo();
    play();

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView) play();
        else pause();
      },
      { rootMargin: "160px 0px", threshold: 0.01 },
    );
    io.observe(shell);

    const onVis = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", onVis);
    reduced.addEventListener("change", syncMotion);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener("change", syncMotion);
    };
  }, [seasonal, revealVideo]);

  return (
    <div ref={shellRef} className="absolute inset-0 overflow-hidden rounded-2xl bg-black sm:rounded-[25px]">
      <img
        alt=""
        src={stillSrc}
        className="size-full object-cover object-center"
        fetchPriority="high"
        decoding="async"
      />

      {seasonal ? (
        <video
          ref={videoRef}
          className="pointer-events-none absolute inset-0 size-full object-cover object-center motion-reduce:hidden"
          style={{ opacity: videoReady ? 1 : 0, transition: "opacity 500ms ease" }}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          poster={NEW_YEAR_HERO_VIDEO.poster}
          aria-hidden
          src={NEW_YEAR_HERO_VIDEO.src}
          onLoadedData={revealVideo}
          onCanPlay={revealVideo}
          onPlaying={revealVideo}
        />
      ) : null}
    </div>
  );
}
