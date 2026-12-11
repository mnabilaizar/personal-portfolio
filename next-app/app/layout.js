import localFont from "next/font/local";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const sans = localFont({ src: "./fonts/ibm-plex-sans-latin.woff2", variable: "--font-body", weight: "400 700", display: "swap" });
const serif = localFont({ src: "./fonts/source-serif-4-latin.woff2", variable: "--font-serif", weight: "400", display: "swap" });

const title = profile.name + " | Portofolio";
const description = "CV digital mahasiswa Sistem dan Teknologi Informasi ITB. Lihat peran pengembangan Reenergize, kemampuan analisis data, pengalaman, dan sertifikat.";
const image = { url: "/opengraph-image.jpg", alt: "Portofolio " + profile.name };
export const metadata = {
  metadataBase: siteUrl ?? new URL("https://personal-portfolio-bice-tau-34.vercel.app"),
  title, description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "id_ID", siteName: "Portofolio Izar", url: "/", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export const viewport = { themeColor: "#090909" };

export default function RootLayout({ children }) {
  return <html lang="id" className={sans.variable + " " + serif.variable}><body>{children}</body></html>;
}
