"use client";

import { inView } from "motion";
import { useEffect, useRef, useState } from "react";
import styles from "../page.module.css";
import useReducedMotionPreference from "./useReducedMotionPreference";

export default function SectionReveals({ children }) {
  const main = useRef(null);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    if (reducedMotion || !window.IntersectionObserver) return;

    const content = main.current;
    const targets = Array.from(content.querySelectorAll("[data-reveal]:not([data-entered])"));
    const stopReveals = inView(targets, (target) => {
      target.dataset.entered = "";
    });
    const hero = content.querySelector("#home");
    const stopHero = inView(hero, () => {
      hero.dataset.visible = "";
      return () => delete hero.dataset.visible;
    });
    const stopAmbient = inView(content.querySelectorAll("[data-ambient]"), (target) => {
      target.dataset.inView = "";
      return () => delete target.dataset.inView;
    });
    const canvas = content.querySelector("canvas");
    let dispose;
    let cancelled = false;
    function loadWave() {
      import("./hero-wave").then(({ mountHeroWave }) => {
        if (!cancelled && window.ResizeObserver) dispose = mountHeroWave(canvas);
      }).catch(() => {
        // The CSS horizon remains visible if the decorative module cannot load.
      });
    }
    const canIdle = typeof window.requestIdleCallback === "function";
    const task = canIdle ? window.requestIdleCallback(loadWave, { timeout: 1600 }) : setTimeout(loadWave, 350);
    function updateDocumentVisibility() {
      content.toggleAttribute("data-tab-hidden", document.hidden);
    }
    document.addEventListener("visibilitychange", updateDocumentVisibility);
    updateDocumentVisibility();

    return () => {
      cancelled = true;
      if (canIdle) window.cancelIdleCallback(task);
      else clearTimeout(task);
      dispose?.();
      stopReveals();
      stopHero();
      stopAmbient();
      content.querySelectorAll("[data-in-view]").forEach(target => delete target.dataset.inView);
      document.removeEventListener("visibilitychange", updateDocumentVisibility);
      delete hero.dataset.visible;
      content.removeAttribute("data-tab-hidden");
    };
  }, [reducedMotion]);

  return (
    <main id="portfolio-main" tabIndex={-1} ref={main} data-motion-paused={paused ? "" : undefined}>
      <canvas className={styles.wave} aria-hidden="true" />
      {!reducedMotion && <button type="button" className={styles.motionControl}
        aria-label="Pause ambient motion" aria-pressed={paused} title={paused ? "Resume motion" : "Pause motion"}
        onClick={() => setPaused(value => !value)}>
        <span aria-hidden="true" className={paused ? styles.play : styles.pause} />
      </button>}
      {children}
    </main>
  );
}
