import localFont from "next/font/local";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const sans = localFont({ src: "./fonts/ibm-plex-sans-latin.woff2", variable: "--font-body", weight: "400 700", display: "swap" });
const serif = localFont({ src: "./fonts/source-serif-4-latin.woff2", variable: "--font-serif", weight: "400", display: "swap" });

const title = profile.name + " | Portfolio";
const description = "Muhammad Nabil Aizar Ramadhan studies Information Systems and Technology at ITB and leads web development for Reenergize. Explore his tech stack, experience, and certificates.";
const image = { url: "/opengraph-image.jpg", alt: profile.name + " wearing sunglasses, with his name and areas of focus below." };
export const metadata = {
  metadataBase: siteUrl ?? new URL("https://personal-portfolio-bice-tau-34.vercel.app"),
  title, description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "en_US", siteName: "Izar’s Portfolio", url: "/", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export const viewport = { themeColor: "#090909" };

export default function RootLayout({ children }) {
  return <html lang="en" className={sans.variable + " " + serif.variable}><body>{children}</body></html>;
}
