# Midex Digital Studio

An independent, remote-first website design and development studio based in Nigeria. The site keeps its existing navy, ivory and champagne visual identity, interactive three-dimensional studio lockup, selected work, service information and quote form.

## Features

- Responsive portfolio and navigation
- Custom website, business, legal and professional-services content
- Floating WhatsApp contact button for `+2348063559368` with the message `Hello, I want a website.`
- Resend-backed quote form with server-side validation, rate limiting and a WhatsApp fallback when delivery is unavailable
- Search metadata, robots rules and sitemap support
- Keyboard-accessible controls and reduced-motion support for the 3D hero

## Requirements

- Node.js `>=20.19.0`

## Run locally

```bash
npm ci
npm run dev
```

The development server binds to `0.0.0.0:3200`. Available checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment configuration

Copy `.env.example` to `.env.local` for local testing. Never commit `.env.local` or real credentials.

Set these server-side values to enable enquiry delivery through Resend:

- `RESEND_API_KEY`: a Resend API key. Keep it server-only.
- `INQUIRY_TO_EMAIL`: the private inbox that receives enquiries. It is not displayed on the public site.
- `INQUIRY_FROM_EMAIL`: a sender address on a domain verified with Resend.

Set `NEXT_PUBLIC_SITE_URL` to the approved HTTPS production origin to populate canonical metadata, the absolute social-sharing image and the sitemap URL. The page's indexing metadata is `index, follow`. If this value is blank, the sitemap contains no entries.

`NEXT_PUBLIC_WHATSAPP_NUMBER` is optional and accepts digits only, including the country code. The studio's supplied number is the fallback. For a shared rate limiter across server instances, set both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Without them, rate limiting is best effort per running server instance.

Until all three Resend values are configured, the enquiry endpoint intentionally reports that nothing was sent. Do not describe the form as operational until a real test enquiry has been accepted and its delivery has been checked in the receiving inbox.

## Hosting note

GitHub can store and version this source, but it does not run the Next.js application. This project includes the server route `/api/inquiry`, so choose a host that supports Next.js App Router route handlers and server-side environment variables. GitHub Pages alone cannot run that route. If the project is converted to a static export, the enquiry form will need a separate server endpoint.

## Portfolio and claims

The portfolio links to Timeout Restaurant, Acefields Attorneys, Ubique Legal, Libra Chambers and the independent FormFlow project. Descriptions avoid unverified performance figures, client quotes and technology claims. The studio is described as based in Nigeria and working remotely. No physical office address, public email, awards, team members, partners or measured business outcomes are invented.

## Deployment

This project deploys to **Cloudflare Workers** through the OpenNext adapter:

```bash
npm ci
npm run deploy     # opennextjs-cloudflare build && opennextjs-cloudflare deploy
```

`wrangler.jsonc` targets the Worker `midex-digital-studio` and attaches
`midexdigitalstudio.com.ng` plus `www` (301 to apex, handled in `next.config.ts`).

Enquiry email is delivered by either **Resend** or **Zoho ZeptoMail**, chosen with
`MAIL_PROVIDER`; see `lib/mail.ts`. `CLOUDFLARE-ZOHO.md` documents the DNS records,
the Zoho Mail mailbox setup and the exact environment variables required.
