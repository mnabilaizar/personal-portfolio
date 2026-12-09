import Image from "next/image";
import Link from "next/link";
import ContentEntrance from "../components/ContentEntrance";
import { portraits } from "../data/photos";
import { profile } from "../data/profile";
import styles from "../page.module.css";

const title = `Outside class | ${profile.nickname}`;
const description = "Izar’s interests outside class, including hiking and music.";
const canonical = process.env.VERCEL_PROJECT_PRODUCTION_URL ? "/tentang-saya" : undefined;

export const metadata = {
  title,
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: { title, description, url: canonical, locale: "en_US", type: "website" },
};

export default function PersonalPage() {
  return (
    <>
      <a className="skip-link" href="#personal-main">Skip to content</a>
      <header className={`${styles.container} ${styles.personalNav}`}>
        <Link className="brand-mark" href="/" aria-label={`${profile.nickname}, home`}>
          {profile.nickname}
        </Link>
        <Link className={styles.textLink} href="/#personal">Back to profile</Link>
      </header>
      <main id="personal-main" tabIndex={-1} className={`${styles.container} ${styles.personalMain}`}>
        <ContentEntrance rootId="personal-main" />
        <h1 className={styles.sectionTitle}>Outside class</h1>
        <div className={styles.personalGrid}>
          <section className={styles.personalCopy} aria-labelledby="hiking-title">
            <h2 id="hiking-title" className={styles.detailHeading}>Hiking</h2>
            <p>I like spending time outdoors and going on hikes.</p>
          </section>
          <section className={styles.personalCopy} aria-labelledby="music-title">
            <h2 id="music-title" className={styles.detailHeading}>Music</h2>
            <p>A few artists and bands I listen to often.</p>
            <ul className={styles.artistList} role="list">
              {profile.interests.musicArtists.map((artist) => <li key={artist}>{artist}</li>)}
            </ul>
          </section>
        </div>
        <ul className={styles.photoGallery} aria-label="Hiking photos" role="list">
          {[portraits.hiking, portraits.woodland].map(({ src, alt, caption }, index) => (
            <li key={src} data-motion-entrance={index}>
              <figure className={styles.personalFigure}>
                <div className={styles.personalPhoto}>
                  <Image src={src} alt={alt} fill sizes="(max-width: 1280px) 44vw, 591px" />
                </div>
                <figcaption>{caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </main>
      <footer className={`${styles.container} ${styles.footer}`}>
        <p>{profile.name} · {profile.portfolioYear}</p>
      </footer>
    </>
  );
}
