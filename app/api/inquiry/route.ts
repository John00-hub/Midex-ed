import { createHash } from "node:crypto";
import { readMailConfig, sendEnquiryEmail } from "../../../lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 5;
const MAX_LOCAL_BUCKETS = 5_000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const projectTypes = new Set([
  "New custom website",
  "Corporate or business website",
  "Legal or professional-services website",
  "Website redesign or rebuild",
  "Responsive development or technical optimisation",
  "Another website project",
]);

type LocalRateBucket = { count: number; resetAt: number };
type ValidationResult =
  | { ok: true; value: { fullName: string; business: string; email: string; website: string; projectType: string; budget: string; projectDescription: string } }
  | { ok: false; message: string };

const localRateBuckets = new Map<string, LocalRateBucket>();

function jsonResponse(body: Record<string, unknown>, status = 200, headers?: HeadersInit): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function allowedOrigins(request: Request): Set<string> {
  const origins = new Set<string>();
  const url = new URL(request.url);
  origins.add(url.origin);

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host");
  if (host) {
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProtocol === "http" || forwardedProtocol === "https" ? forwardedProtocol : url.protocol.slice(0, -1);
    try {
      origins.add(new URL(`${protocol}://${host}`).origin);
    } catch {
      // Ignore malformed proxy headers; the request URL and configured site URL remain authoritative.
    }
  }

  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSite) {
    try {
      const configuredUrl = new URL(configuredSite);
      if (configuredUrl.protocol === "https:" || configuredUrl.protocol === "http:") origins.add(configuredUrl.origin);
    } catch {
      // An invalid optional canonical URL must not weaken the same-origin check.
    }
  }
  return origins;
}

function getClientAddress(request: Request): string {
  const direct = request.headers.get("x-real-ip") || request.headers.get("cf-connecting-ip");
  if (direct?.trim()) return direct.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function cleanText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/\r\n?/g, "\n")
    .split("")
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code === 9 || code === 10 || (code >= 32 && (code < 127 || code > 159));
    })
    .join("")
    .trim();
}

function validatePayload(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { ok: false, message: "Please review the form and try again. Nothing was sent." };
  const data = payload as Record<string, unknown>;
  const fullName = typeof data.fullName === "string" ? cleanText(data.fullName) : "";
  const business = typeof data.business === "string" ? cleanText(data.business) : "";
  const email = typeof data.email === "string" ? cleanText(data.email) : "";
  const rawWebsite = typeof data.website === "string" ? cleanText(data.website) : "";
  const projectType = typeof data.projectType === "string" ? cleanText(data.projectType) : "";
  const budget = typeof data.budget === "string" ? cleanText(data.budget).replace(/[\r\n]/g, " ") : "";
  const projectDescription = typeof data.projectDescription === "string" ? cleanText(data.projectDescription) : "";
  const fax = typeof data.fax === "string" ? cleanText(data.fax) : "";
  const startedAt = typeof data.startedAt === "number" ? data.startedAt : Number.NaN;

  if (fax) return { ok: false, message: "This enquiry could not be validated. Please review the form and try again." };
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1_500 || startedAt > Date.now() + 5_000) {
    return { ok: false, message: "Please wait a moment, review your details and try again. Nothing was sent." };
  }
  if (fullName.length < 2 || fullName.length > 120) return { ok: false, message: "Enter your name (2 to 120 characters). Nothing was sent." };
  if (business.length < 2 || business.length > 160) return { ok: false, message: "Enter a business or organisation name (2 to 160 characters). Nothing was sent." };
  if (email.length > 254 || !emailPattern.test(email)) return { ok: false, message: "Enter a valid email address. Nothing was sent." };
  if (rawWebsite.length > 2_048) return { ok: false, message: "The website address is too long. Nothing was sent." };

  let website = "";
  if (rawWebsite) {
    try {
      const parsedWebsite = new URL(rawWebsite);
      if ((parsedWebsite.protocol !== "https:" && parsedWebsite.protocol !== "http:") || parsedWebsite.username || parsedWebsite.password) {
        return { ok: false, message: "Enter a complete website address beginning with http:// or https://. Nothing was sent." };
      }
      website = parsedWebsite.toString();
    } catch {
      return { ok: false, message: "Enter a complete website address beginning with http:// or https://. Nothing was sent." };
    }
  }

  if (!projectTypes.has(projectType)) return { ok: false, message: "Choose one of the listed project types. Nothing was sent." };
  if (budget.length > 100) return { ok: false, message: "Keep the budget note to 100 characters or fewer. Nothing was sent." };
  if (projectDescription.length < 20 || projectDescription.length > 5_000) {
    return { ok: false, message: "Describe the project in 20 to 5,000 characters. Nothing was sent." };
  }

  return { ok: true, value: { fullName, business, email, website, projectType, budget, projectDescription } };
}

function sweepLocalBuckets(now: number): void {
  for (const [key, bucket] of localRateBuckets) {
    if (bucket.resetAt <= now) localRateBuckets.delete(key);
  }
  if (localRateBuckets.size > MAX_LOCAL_BUCKETS) localRateBuckets.clear();
}

async function checkRateLimit(address: string): Promise<{ allowed: boolean; retryAfter: number }> {
  const now = Date.now();
  const addressHash = createHash("sha256").update(address).digest("hex").slice(0, 32);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (Boolean(redisUrl) !== Boolean(redisToken)) throw new Error("Both Upstash REST credentials are required for the shared rate limiter.");

  if (redisUrl && redisToken) {
    const script = "local count = redis.call('INCR', KEYS[1]); if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]); end; local ttl = redis.call('PTTL', KEYS[1]); return {count, ttl};";
    const response = await fetch(redisUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", script, 1, `midex:inquiry:${addressHash}`, RATE_WINDOW_MS]),
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error(`Shared rate limiter returned ${response.status}.`);
    const result = await response.json() as { result?: unknown; error?: string };
    if (result.error || !Array.isArray(result.result)) throw new Error("Shared rate limiter returned an invalid response.");
    const [count, ttl] = result.result.map(Number);
    if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error("Shared rate limiter returned invalid limits.");
    return { allowed: count <= RATE_MAX, retryAfter: Math.max(1, Math.ceil(ttl / 1_000)) };
  }

  if (localRateBuckets.size > MAX_LOCAL_BUCKETS || localRateBuckets.size % 128 === 0) sweepLocalBuckets(now);
  const current = localRateBuckets.get(addressHash);
  if (!current || current.resetAt <= now) {
    localRateBuckets.set(addressHash, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfter: Math.ceil(RATE_WINDOW_MS / 1_000) };
  }
  if (current.count >= RATE_MAX) return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)) };
  current.count += 1;
  return { allowed: true, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1_000)) };
}

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin) {
    let parsedOrigin: string;
    try {
      parsedOrigin = new URL(origin).origin;
    } catch {
      return jsonResponse({ ok: false, message: "The request origin could not be verified. Nothing was sent." }, 403);
    }
    if (!allowedOrigins(request).has(parsedOrigin)) {
      return jsonResponse({ ok: false, message: "The request origin could not be verified. Nothing was sent." }, 403);
    }
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() || "";
  if (!contentType.includes("application/json")) return jsonResponse({ ok: false, message: "The enquiry must be sent as a form submission. Nothing was sent." }, 415);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) return jsonResponse({ ok: false, message: "The enquiry is too large. Nothing was sent." }, 413);

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ ok: false, message: "The enquiry could not be read. Nothing was sent." }, 400);
  }
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) return jsonResponse({ ok: false, message: "The enquiry is too large. Nothing was sent." }, 413);

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    return jsonResponse({ ok: false, message: "The enquiry is not valid JSON. Nothing was sent." }, 400);
  }

  const validation = validatePayload(payload);
  if (!validation.ok) return jsonResponse({ ok: false, message: validation.message }, 400);

  let limit: { allowed: boolean; retryAfter: number };
  try {
    limit = await checkRateLimit(getClientAddress(request));
  } catch {
    return jsonResponse({ ok: false, message: "The enquiry service could not verify this request. Nothing was sent; please try again later." }, 503);
  }
  if (!limit.allowed) {
    return jsonResponse({ ok: false, message: "There have been several enquiries from this connection. Please wait a little before trying again. Nothing was sent." }, 429, { "Retry-After": String(limit.retryAfter) });
  }

  const mailConfig = readMailConfig();
  if (!mailConfig.ok) {
    console.error("Inquiry email service is not configured:", mailConfig.reason);
    return jsonResponse({ ok: false, message: "The enquiry service is not configured yet. Nothing was sent. Please try again later." }, 503);
  }

  const { fullName, business, email, website, projectType, budget, projectDescription } = validation.value;
  const message = [
    "New website project enquiry: Midex Digital Studio",
    "",
    `Full name: ${fullName}`,
    `Business or organisation: ${business}`,
    `Email: ${email}`,
    `Current website: ${website || "Not provided"}`,
    `Project type: ${projectType}`,
    `Approximate budget: ${budget || "Not provided"}`,
    "",
    "Project description:",
    projectDescription,
  ].join("\n");

  const delivery = await sendEnquiryEmail(mailConfig.config, {
    subject: "New website enquiry: Midex Digital Studio",
    text: message,
    replyTo: email,
    replyToName: fullName,
  });

  if (!delivery.ok) {
    console.error("Inquiry email delivery failed:", delivery.reason);
    const failureMessage = delivery.reason.endsWith(":unreachable")
      ? "The email service could not be reached. Nothing was sent; please try again later."
      : "The email service could not accept this enquiry. Nothing was sent; please try again later.";
    return jsonResponse({ ok: false, message: failureMessage }, 502);
  }

  return jsonResponse({ ok: true });
}
