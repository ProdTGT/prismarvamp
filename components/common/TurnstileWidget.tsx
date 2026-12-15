"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim().replace(/,+$/, "") || "";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        },
      ) => string;
      remove: (widgetId: string) => void;
    };
    __onTurnstileLoad?: () => void;
  }
}

type Props = {
  onToken: (token: string | null) => void;
  className?: string;
};

/**
 * Cloudflare Turnstile widget. Calls onToken(token|null) when solved/expired.
 * When no site key is configured, leaves token empty (local/dev only).
 */
export default function TurnstileWidget({ onToken, className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) {
      onTokenRef.current?.("");
      return;
    }

    let cancelled = false;

    function render() {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current != null) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => {
          if (process.env.NODE_ENV !== "production") {
            console.info("[turnstile] token for local tests:\n", token);
          }
          onTokenRef.current?.(token);
        },
        "expired-callback": () => onTokenRef.current?.(null),
        "error-callback": () => onTokenRef.current?.(null),
        theme: "dark",
      });
    }

    if (window.turnstile) {
      render();
    } else {
      window.__onTurnstileLoad = () => {
        if (!cancelled) render();
      };
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current != null && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
      }
      widgetIdRef.current = null;
    };
  }, []);

  if (!TURNSTILE_SITE_KEY) {
    return (
      <p className={`text-xs text-white/40 ${className}`}>
        Captcha skipped (not configured for this environment).
      </p>
    );
  }

  return (
    <div className={className}>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__onTurnstileLoad"
        strategy="afterInteractive"
      />
      <div ref={containerRef} />
    </div>
  );
}
