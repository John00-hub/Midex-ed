/**
 * Enquiry email delivery.
 *
 * Two providers are supported behind one switch so the site is not tied to a
 * single vendor:
 *   - "resend"    : Resend transactional API (default)
 *   - "zeptomail" : Zoho ZeptoMail transactional API (Zoho's sending service)
 *
 * Both accept a plain-text body. Validation, cleaning, origin checks and rate
 * limiting all happen in the route handler before this module is called.
 */

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

export type MailProvider = "resend" | "zeptomail";

export type MailConfig = {
  provider: MailProvider;
  recipient: string;
  senderAddress: string;
  senderName: string;
  secret: string;
  endpoint: string;
};

export type MailConfigResult =
  | { ok: true; config: MailConfig }
  | { ok: false; reason: string };

export type DeliveryResult =
  | { ok: true; providerId: string }
  | { ok: false; reason: string };

const DEFAULT_ENDPOINTS: Record<MailProvider, string> = {
  resend: "https://api.resend.com/emails",
  zeptomail: "https://api.zeptomail.com/v1.1/email",
};

function splitSender(raw: string): { address: string; name: string } {
  const angled = raw.match(/^\s*"?([^"<>]*?)"?\s*<([^<>\s]+@[^<>\s]+)>\s*$/u);
  if (angled) return { address: angled[2].trim(), name: angled[1].trim() };
  return { address: raw.trim(), name: "" };
}

export function readMailConfig(env: NodeJS.ProcessEnv = process.env): MailConfigResult {
  const requested = (env.MAIL_PROVIDER?.trim().toLowerCase() || "resend");
  if (requested !== "resend" && requested !== "zeptomail") {
    return { ok: false, reason: `MAIL_PROVIDER must be "resend" or "zeptomail", received "${requested}".` };
  }
  const provider: MailProvider = requested;

  const recipient = env.INQUIRY_TO_EMAIL?.trim() ?? "";
  if (!recipient || !emailPattern.test(recipient)) {
    return { ok: false, reason: "INQUIRY_TO_EMAIL is missing or is not a valid address." };
  }

  const sender = splitSender(env.INQUIRY_FROM_EMAIL?.trim() ?? "");
  if (!sender.address || !emailPattern.test(sender.address)) {
    return { ok: false, reason: "INQUIRY_FROM_EMAIL is missing or is not a valid address." };
  }
  const senderName = sender.name || env.INQUIRY_FROM_NAME?.trim() || "Midex Digital Studio";

  const secret = (provider === "zeptomail"
    ? env.ZEPTOMAIL_SEND_MAIL_TOKEN
    : env.RESEND_API_KEY)?.trim() ?? "";
  if (!secret) {
    return {
      ok: false,
      reason: provider === "zeptomail"
        ? "ZEPTOMAIL_SEND_MAIL_TOKEN is missing."
        : "RESEND_API_KEY is missing.",
    };
  }

  const endpoint = (provider === "zeptomail"
    ? env.ZEPTOMAIL_API_URL
    : env.RESEND_API_URL)?.trim() || DEFAULT_ENDPOINTS[provider];

  return {
    ok: true,
    config: { provider, recipient, senderAddress: sender.address, senderName, secret, endpoint },
  };
}

export type EnquiryEmail = {
  subject: string;
  text: string;
  replyTo: string;
  replyToName: string;
};

async function sendWithResend(config: MailConfig, email: EnquiryEmail): Promise<DeliveryResult> {
  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${config.senderName} <${config.senderAddress}>`,
      to: [config.recipient],
      reply_to: email.replyTo,
      subject: email.subject,
      text: email.text,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    return { ok: false, reason: `resend:${response.status}` };
  }

  const payload = await response.json().catch(() => null) as { id?: unknown } | null;
  if (!payload || typeof payload.id !== "string" || payload.id.length === 0) {
    return { ok: false, reason: "resend:unconfirmed" };
  }
  return { ok: true, providerId: payload.id };
}

async function sendWithZeptoMail(config: MailConfig, email: EnquiryEmail): Promise<DeliveryResult> {
  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Zoho-enczapikey ${config.secret}`,
    },
    body: JSON.stringify({
      from: { address: config.senderAddress, name: config.senderName },
      to: [{ email_address: { address: config.recipient, name: "Midex Digital Studio" } }],
      reply_to: [{ address: email.replyTo, name: email.replyToName }],
      subject: email.subject,
      textbody: email.text,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    return { ok: false, reason: `zeptomail:${response.status}` };
  }

  // ZeptoMail answers 201 with a `data` array carrying a per-message code.
  const payload = await response.json().catch(() => null) as
    | { data?: Array<{ code?: unknown; message?: unknown }>; message?: unknown }
    | null;
  const first = payload?.data?.[0];
  if (!Array.isArray(payload?.data) || payload.data.length === 0 || !first) {
    return { ok: false, reason: "zeptomail:unconfirmed" };
  }
  const providerId = typeof first.code === "string" ? first.code : "accepted";
  return { ok: true, providerId };
}

export async function sendEnquiryEmail(config: MailConfig, email: EnquiryEmail): Promise<DeliveryResult> {
  try {
    return config.provider === "zeptomail"
      ? await sendWithZeptoMail(config, email)
      : await sendWithResend(config, email);
  } catch {
    return { ok: false, reason: `${config.provider}:unreachable` };
  }
}
