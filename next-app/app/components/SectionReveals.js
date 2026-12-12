"use client";

import { inView } from "motion";
import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

export default function SectionReveals({ children }) {
  const main = useRef(null);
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
    function updateDocumentVisibility() {
      content.toggleAttribute("data-tab-hidden", document.hidden);
    }
    document.addEventListener("visibilitychange", updateDocumentVisibility);
    updateDocumentVisibility();

    return () => {
      stopReveals();
      stopHero();
      document.removeEventListener("visibilitychange", updateDocumentVisibility);
      delete hero.dataset.visible;
      content.removeAttribute("data-tab-hidden");
    };
  }, [reducedMotion]);

  return <main id="portfolio-main" tabIndex={-1} ref={main}>{children}</main>;
}
