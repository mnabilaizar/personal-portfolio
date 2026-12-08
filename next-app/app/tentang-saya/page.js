import Image from "next/image";
import Link from "next/link";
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
        <h1 className={styles.sectionTitle}>Outside class</h1>
        <div className={styles.personalGrid}>
          <div className={styles.personalCopy}>
            <section aria-labelledby="hiking-title">
              <h2 id="hiking-title" className={styles.detailHeading}>Hiking</h2>
              <p>I like hiking in my free time.</p>
            </section>
            <section aria-labelledby="music-title">
              <h2 id="music-title" className={styles.detailHeading}>Music</h2>
              <p>A few artists and bands I listen to often.</p>
              <ul className={styles.artistList} role="list">
                {profile.interests.musicArtists.map((artist) => <li key={artist}>{artist}</li>)}
              </ul>
            </section>
          </div>
          <figure className={styles.personalFigure}>
            <div className={styles.personalPhoto}>
              <Image
                src="/portrait/pendakian.webp"
                alt="Izar sitting on a rock overlooking the hills during a hike"
                fill
                sizes="(max-width: 700px) 90vw, (max-width: 1280px) 48vw, 620px"
              />
            </div>
          </figure>
        </div>
      </main>
      <footer className={`${styles.container} ${styles.footer}`}>
        <p>{profile.name} · {profile.portfolioYear}</p>
      </footer>
    </>
  );
}
