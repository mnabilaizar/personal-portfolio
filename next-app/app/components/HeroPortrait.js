import Image from "next/image";
import styles from "../page.module.css";

export default function HeroPortrait() {
  return (
    <div className={styles.artwork}>
      <div className={styles.subject}>
        <Image src="/portrait/izar-subjek.webp" alt="Muhammad Nabil Aizar Ramadhan wearing sunglasses."
          fill sizes="(max-width: 640px) 100vw, 640px" preload />
      </div>
    </div>
  );
}
