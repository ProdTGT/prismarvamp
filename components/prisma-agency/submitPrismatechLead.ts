/** Inbox for all site leads (popup + contact forms). */
export const PRISMATECH_LEAD_EMAIL = "info@prismatechinc.com";

export type LeadSource = "popup" | "contact_desktop" | "contact_mobile" | "newsletter";

export type LeadPayload = {
  name: string;
  email: string;
  phone: string;
  message: string;
  source: LeadSource;
  /** Set only when the form shows the SMS consent checkbox. */
  smsConsent?: boolean;
  /** Cloudflare Turnstile token from the widget. */
  turnstileToken?: string;
};

type ApiResult = { ok?: boolean; error?: string; success?: boolean; message?: string };

/**
 * Delivers lead via `/api/agency-lead` (Turnstile verified server-side, then FormSubmit).
 */
export async function submitPrismatechLead(
  payload: LeadPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/agency-lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        message: payload.message.trim(),
        source: payload.source,
        ...(typeof payload.smsConsent === "boolean" ? { smsConsent: payload.smsConsent } : {}),
        turnstileToken: payload.turnstileToken?.trim() || "",
      }),
    });

    const data = (await res.json().catch(() => ({}))) as ApiResult;

    if (!res.ok || data.ok === false) {
      return {
        ok: false,
        error: data.error || data.message || `Request failed (${res.status})`,
      };
    }

    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}
