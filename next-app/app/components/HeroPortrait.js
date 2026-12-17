import Image from "next/image";
import styles from "../page.module.css";

export default function HeroPortrait() {
  return (
    <div className={styles.artwork}>
      <div className={styles.landscape} aria-hidden="true">
        <Image src="/portrait/izar-hero.webp" alt=""
          fill sizes="(max-width: 640px) min(100vw, 48svh, 448px), min(68svh, 704px, 86vw)" loading="eager" fetchPriority="high" />
      </div>
      <div className={styles.subject}>
        <Image src="/portrait/izar-subjek.webp" alt="Muhammad Nabil Aizar Ramadhan wearing sunglasses."
          fill sizes="(max-width: 640px) min(100vw, 48svh, 448px), min(68svh, 704px, 86vw)" loading="eager" fetchPriority="high" />
      </div>
    </div>
  );
}
