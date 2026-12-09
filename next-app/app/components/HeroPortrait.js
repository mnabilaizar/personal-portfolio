"use client";

import Image from "next/image";
import { useState } from "react";
import { portraits } from "../data/photos";
import styles from "../page.module.css";

const sizes = "(max-width: 640px) 88vw, (max-width: 900px) 42vw, (max-width: 1150px) 40vw, 470px";

export default function HeroPortrait() {
  const [alternate, setAlternate] = useState(false);
  const [ready, setReady] = useState(false);
  const showAlternate = alternate && ready;

  return (
    <div className={styles.heroVisual}>
      <div id="hero-portrait" className={styles.portraitFrame} data-motion-entrance="hero">
        <Image
          src={portraits.sunglasses.src}
          alt={showAlternate ? "" : portraits.sunglasses.alt}
          className={styles.heroPhoto}
          fill
          sizes={sizes}
          loading="eager"
          fetchPriority="high"
        />
        <Image
          src={portraits.woodland.src}
          alt={showAlternate ? portraits.woodland.alt : ""}
          className={`${styles.heroPhoto} ${styles.alternatePhoto}`}
          data-active={showAlternate}
          onLoad={() => setReady(true)}
          fill
          sizes={sizes}
        />
      </div>
      <div className={styles.portraitControls}>
        <button
          type="button"
          className={styles.portraitSwitch}
          aria-controls="hero-portrait"
          aria-pressed={showAlternate}
          disabled={!ready}
          onClick={() => setAlternate((current) => !current)}
        >
          <span className={styles.switchIcon} aria-hidden="true">
            <span className="link-arrow" />
            <span className="link-arrow" data-direction="back" />
          </span>
          Switch portrait
        </button>
        <a className={styles.scrollCue} href="#tentang">
          Scroll to About <span className="link-arrow" data-direction="down" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
