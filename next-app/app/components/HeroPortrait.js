"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useState } from "react";
import { portraits } from "../data/photos";
import styles from "../page.module.css";
import useReducedMotionPreference from "./useReducedMotionPreference";

const sizes = "(max-width: 700px) min(115vw, 640px), (max-width: 1100px) max(72vw, 86svh), max(min(60vw, 816px), 86svh)";

export default function HeroPortrait() {
  const [alternate, setAlternate] = useState(false);
  const [ready, setReady] = useState(false);
  const reduceMotion = useReducedMotionPreference();
  const showAlternate = alternate && ready;

  return (
    <>
      <div className={styles.heroVisual}>
        <div className={styles.portraitTrack} data-hero-track>
          <div id="hero-portrait" className={styles.portraitPlate} data-hero-reveal>
            <Image
              src={portraits.sunglasses.src}
              alt={showAlternate ? "" : portraits.sunglasses.alt}
              className={styles.heroPhoto}
              fill
              sizes={sizes}
              loading="eager"
              fetchPriority="high"
            />
            <motion.div
              className={styles.alternatePhoto}
              data-active={showAlternate}
              initial={false}
              animate={{ opacity: showAlternate ? 1 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            >
              <Image
                src="/portrait/potret-hutan-hero.webp"
                alt={showAlternate ? portraits.woodland.alt : ""}
                className={styles.heroPhoto}
                onLoad={() => setReady(true)}
                fill
                sizes={sizes}
              />
            </motion.div>
          </div>
        </div>
      </div>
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
    </>
  );
}
