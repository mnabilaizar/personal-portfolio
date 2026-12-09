import localFont from "next/font/local";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const plexSans = localFont({
  src: "./fonts/ibm-plex-sans-latin.woff2",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});

const title = `${profile.name} | Portfolio`;
const description =
  "Muhammad Nabil Aizar Ramadhan studies Information Systems and Technology at Institut Teknologi Bandung and leads website development for Reenergize.";
const shareImage = {
  url: "/portrait/izar-hero-scene.webp",
  width: 1600,
  height: 1108,
  alt: `Portrait of ${profile.name}`,
};
export const metadata = {
  title,
  description,
  metadataBase: siteUrl ?? new URL("http://localhost:3000"),
  alternates: siteUrl ? { canonical: "/" } : undefined,
  openGraph: {
    title,
    description,
    siteName: "Izar’s portfolio",
    locale: "en_US",
    type: "website",
    url: siteUrl?.href,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export const viewport = { themeColor: "#141915" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={plexSans.variable}>
      <body>{children}</body>
    </html>
  );
}
