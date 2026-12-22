/**
 * Verify Cloudflare Turnstile token server-side (fail-closed).
 */

/** Cloudflare always-pass test secret — siteverify accepts any string; we tighten locally. */
const CF_ALWAYS_PASS_SECRET = "1x0000000000000000000000000000000AA";
/** Token the visible always-pass widget emits. */
const CF_ALWAYS_PASS_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

/** One-time use cache (per server instance). */
const usedTokens = new Map<string, number>();
const USED_TOKEN_TTL_MS = 10 * 60 * 1000;
const USED_TOKEN_MAX = 5000;

export type TurnstileOk = { ok: true };
export type TurnstileFail = {
  ok: false;
  status: number;
  error: string;
  codes?: string[];
  got?: string;
  expected?: string;
};

export async function assertTurnstile(
  token: string | undefined | null,
  ip?: string,
): Promise<TurnstileOk | TurnstileFail> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim().replace(/,+$/, "");
  const isProd = process.env.NODE_ENV === "production";

  if (!secret) {
    if (isProd) {
      return {
        ok: false,
        status: 503,
        error: "Captcha is not configured. Please try again later.",
      };
    }
    console.warn(
      "[turnstile] TURNSTILE_SECRET_KEY missing — skipping verification in non-production",
    );
    return { ok: true };
  }

  const trimmed = typeof token === "string" ? token.trim() : "";
  if (!trimmed || trimmed === "dev-bypass") {
    return {
      ok: false,
      status: 400,
      error: "Please complete the captcha and try again.",
    };
  }

  // Always-pass test secret accepts ANY response from Cloudflare — reject non-widget junk.
  if (secret === CF_ALWAYS_PASS_SECRET && trimmed !== CF_ALWAYS_PASS_TOKEN) {
    return {
      ok: false,
      status: 403,
      error: "Captcha verification failed. Please refresh and try again.",
      ...(!isProd ? { codes: ["invalid-input-response"] } : {}),
    };
  }

  if (isTokenUsed(trimmed)) {
    return {
      ok: false,
      status: 403,
      error: "Captcha verification failed. Please refresh and try again.",
      ...(!isProd ? { codes: ["timeout-or-duplicate"] } : {}),
    };
  }

  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", trimmed);
  // Only forward public client IPs. Loopback/private IPs from local curl/dev
  // proxy do not match the IP Cloudflare saw when the widget was solved.
  if (isPublicIp(ip)) body.set("remoteip", ip);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      },
    );
    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      hostname?: string;
      action?: string;
      "error-codes"?: string[];
      metadata?: { result_with_testing_key?: boolean };
    };

    if (!data.success) {
      const codes = Array.isArray(data["error-codes"]) ? data["error-codes"] : [];
      console.warn("[turnstile] siteverify rejected:", codes.join(", ") || "unknown");
      return {
        ok: false,
        status: 403,
        error: "Captcha verification failed. Please refresh and try again.",
        ...(!isProd && codes.length ? { codes } : {}),
      };
    }

    const expectedHost = resolveExpectedHostname();
    if (isProd && !expectedHost) {
      console.error(
        "[turnstile] TURNSTILE_EXPECTED_HOSTNAME / NEXT_PUBLIC_SITE_URL missing in production",
      );
      return {
        ok: false,
        status: 503,
        error: "Captcha is not configured. Please try again later.",
      };
    }
    // Dummy Cloudflare test keys report hostname "example.com" — skip host check.
    const usingTestKey = Boolean(data.metadata?.result_with_testing_key);
    if (
      !usingTestKey &&
      expectedHost &&
      data.hostname &&
      !hostnamesMatch(data.hostname, expectedHost)
    ) {
      console.warn(
        `[turnstile] hostname mismatch: got=${data.hostname} expected=${expectedHost}`,
      );
      return {
        ok: false,
        status: 403,
        error: "Captcha verification failed. Please refresh and try again.",
        ...(!isProd
          ? { codes: ["hostname-mismatch"], got: data.hostname, expected: expectedHost }
          : {}),
      };
    }

    const expectedAction = process.env.TURNSTILE_EXPECTED_ACTION?.trim();
    if (expectedAction) {
      if (!data.action || data.action !== expectedAction) {
        return {
          ok: false,
          status: 403,
          error: "Captcha verification failed. Please refresh and try again.",
          ...(!isProd ? { codes: ["action-mismatch"] } : {}),
        };
      }
    }

    markTokenUsed(trimmed);
    return { ok: true };
  } catch (err) {
    console.error("[turnstile] siteverify failed:", err);
    return {
      ok: false,
      status: 503,
      error: "Captcha verification unavailable. Please try again.",
    };
  }
}

function isTokenUsed(token: string) {
  pruneUsedTokens();
  return usedTokens.has(token);
}

function markTokenUsed(token: string) {
  pruneUsedTokens();
  usedTokens.set(token, Date.now());
  if (usedTokens.size > USED_TOKEN_MAX) {
    const oldest = usedTokens.keys().next().value;
    if (oldest) usedTokens.delete(oldest);
  }
}

function pruneUsedTokens() {
  const cutoff = Date.now() - USED_TOKEN_TTL_MS;
  for (const [token, at] of usedTokens) {
    if (at < cutoff) usedTokens.delete(token);
  }
}

/** Accept bare host (`prismatechinc.com`) or full URL (`https://prismatechinc.com`). */
function normalizeHostname(value: string | undefined | null) {
  const raw = value?.trim();
  if (!raw) return "";
  try {
    if (raw.includes("://")) return new URL(raw).hostname;
    if (raw.includes("/")) return new URL(`https://${raw}`).hostname;
    return raw.replace(/:\d+$/, "");
  } catch {
    return raw;
  }
}

function resolveExpectedHostname() {
  const explicit = normalizeHostname(process.env.TURNSTILE_EXPECTED_HOSTNAME);
  if (explicit) return explicit;
  return normalizeHostname(process.env.NEXT_PUBLIC_SITE_URL);
}

function hostnamesMatch(got: string, expected: string) {
  const a = normalizeHostname(got).toLowerCase();
  const b = normalizeHostname(expected).toLowerCase();
  if (!a || !b) return false;
  if (a === b) return true;
  const local = new Set(["localhost", "127.0.0.1", "::1"]);
  return local.has(a) && local.has(b);
}

function isPublicIp(ip: string | undefined): ip is string {
  if (!ip || ip === "unknown") return false;
  const v = ip.trim().toLowerCase();
  if (v === "127.0.0.1" || v === "::1" || v === "localhost") return false;
  if (v.startsWith("10.") || v.startsWith("192.168.") || v.startsWith("fc") || v.startsWith("fd"))
    return false;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(v)) return false;
  return true;
}

/** Best-effort client IP from common proxy headers. */
export function clientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
