"use client";

import { inView } from "motion";
import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

export default function SectionReveals({ children }) {
  const main = useRef(null);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    if (reducedMotion || !window.IntersectionObserver) return;

    const targets = Array.from(main.current.querySelectorAll("[data-reveal]:not([data-entered])"));
    return inView(targets, (target) => {
      target.dataset.entered = "";
    });
  }, [reducedMotion]);

  return <main id="portfolio-main" tabIndex={-1} ref={main}>{children}</main>;
}
