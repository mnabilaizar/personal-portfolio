import localFont from "next/font/local";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import "./globals.css";

const sans = localFont({ src: "./fonts/ibm-plex-sans-latin.woff2", variable: "--font-body", weight: "400 700", display: "swap" });

const title = profile.name + " | Portfolio";
const description = "Muhammad Nabil Aizar Ramadhan studies Information Systems and Technology at Institut Teknologi Bandung. Explore his interests in data science and web development, technical skills, and experience.";
const image = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: profile.name + " wearing sunglasses, framed by a dark horizon and gold waves.",
};
export const metadata = {
  metadataBase: siteUrl,
  title, description,
  icons: { icon: { url: "/mna-mark.svg", type: "image/svg+xml" } },
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "en_US", siteName: "Izar’s Portfolio", url: "/", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export const viewport = { themeColor: "#080808" };

export default function RootLayout({ children }) {
  return <html lang="en" className={sans.variable}><body>{children}</body></html>;
}
