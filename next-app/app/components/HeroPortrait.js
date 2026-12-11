import Image from "next/image";
import { profile } from "../data/profile";
import styles from "../page.module.css";

export default function HeroPortrait() {
  return <div className={styles.artwork} data-hero-reveal>
    <div className={styles.landscape} aria-hidden="true">
      <Image src="/portrait/izar-hero.webp" alt="" fill sizes="(max-width: 640px) 100vw, 650px" preload />
    </div>
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.marqueeTrack} data-marquee>
        <span>{profile.name}</span><span>{profile.name}</span>
      </div>
    </div>
    <div className={styles.subject}>
      <Image src="/portrait/izar-subjek.webp" alt="Muhammad Nabil Aizar Ramadhan mengenakan kacamata hitam." fill sizes="(max-width: 640px) 100vw, 650px" preload />
    </div>
  </div>;
}
