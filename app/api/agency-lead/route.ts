import { NextResponse } from "next/server";
import { assertTurnstile, clientIpFromRequest } from "@/lib/leads/turnstile";

const RECIPIENT = "info@prismatechinc.com";
const SOURCES = new Set(["popup", "contact_desktop", "contact_mobile", "newsletter"]);

function text(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown> | null;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) body = null;
    else body = parsed as Record<string, unknown>;
  } catch {
    body = null;
  }

  if (!body) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const ip = clientIpFromRequest(request);
  const turnstile = await assertTurnstile(
    typeof body.turnstileToken === "string" ? body.turnstileToken : "",
    ip,
  );
  if (!turnstile.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: turnstile.error,
        ...(process.env.NODE_ENV !== "production"
          ? {
              ...(turnstile.codes ? { codes: turnstile.codes } : {}),
              ...(turnstile.got ? { got: turnstile.got } : {}),
              ...(turnstile.expected ? { expected: turnstile.expected } : {}),
            }
          : {}),
      },
      { status: turnstile.status },
    );
  }

  const name = text(body.name, 100);
  const email = text(body.email, 200);
  const phone = text(body.phone, 40) || "—";
  const message = text(body.message, 1500);
  const source = text(body.source, 40);
  const smsConsent =
    typeof body.smsConsent === "boolean" ? body.smsConsent : undefined;

  if (!name || !email || !SOURCES.has(source)) {
    return NextResponse.json(
      { ok: false, error: "Please fill in the required fields and try again." },
      { status: 400 },
    );
  }

  const fields: Record<string, string> = {
    _subject: `Prismatech lead — ${source.replace(/_/g, " ")}`,
    _template: "table",
    name,
    email,
    phone,
    message: message || "Lead request from PrismaTech site.",
  };
  if (typeof smsConsent === "boolean") {
    fields.sms_consent = smsConsent ? "Yes" : "No";
  }

  const origin = request.headers.get("origin") || new URL(request.url).origin;
  const referer = request.headers.get("referer") || origin;

  try {
    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(RECIPIENT)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: origin,
          Referer: referer,
        },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(15000),
      },
    );
    const result = (await response.json().catch(() => null)) as
      | { success?: string | boolean; message?: string }
      | null;
    const success = result?.success === true || result?.success === "true";
    const note = String(result?.message || "");
    if (!response.ok || !success) {
      const activating = /activat/i.test(note);
      return NextResponse.json(
        {
          ok: false,
          error: activating
            ? "Check info@prismatechinc.com for a one-time confirmation email, open it, then submit again."
            : "We couldn’t send that just now. Please try again, or email info@prismatechinc.com.",
        },
        { status: activating ? 409 : 502 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "We couldn’t send that just now. Please try again, or email info@prismatechinc.com.",
      },
      { status: 502 },
    );
  }
}
