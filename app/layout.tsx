import type { Metadata, Viewport } from "next";
import { getPublicSiteUrl } from "@/lib/site";
import "./globals.css";
import "./refinements.css";

const publicSiteUrl = getPublicSiteUrl();
const pageTitle = "Website Design for Growing Businesses | Midex Digital Studio";
const pageDescription = "Custom websites for growing businesses. Based in Nigeria, working remotely for businesses and professional services anywhere.";
const socialImage = publicSiteUrl ? `${publicSiteUrl}/images/brand/midex-social-share.jpg` : undefined;

export const metadata: Metadata = {
  ...(publicSiteUrl ? { metadataBase: new URL(publicSiteUrl), alternates: { canonical: "/" } } : {}),
  title: pageTitle,
  description: pageDescription,
  applicationName: "Midex Digital Studio",
  category: "website design and development",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    type: "website",
    siteName: "Midex Digital Studio",
    locale: "en_NG",
    ...(publicSiteUrl ? { url: publicSiteUrl } : {}),
    ...(socialImage ? { images: [{ url: socialImage, width: 1200, height: 630, alt: "Midex Digital Studio: custom website design and development" }] } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    ...(socialImage ? { images: [socialImage] } : {}),
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101a2b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
