import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const title = `${profile.name} | Portfolio`;
const description =
  "Izar is an undergraduate in Information Systems and Technology at Institut Teknologi Bandung. Read about his campus roles, technical skills, and certifications.";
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

export const viewport = { themeColor: "#17191c" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
