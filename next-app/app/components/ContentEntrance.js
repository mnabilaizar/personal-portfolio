"use client";

// @refresh reset
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { inView } from "motion";
import { animate } from "motion/mini";

export default function ContentEntrance({ rootId = "portfolio-main" }) {
  const revealed = useRef(new WeakSet());

  useEffect(() => {
    const main = document.getElementById(rootId);
    if (!main) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const played = revealed.current;

    gsap.registerPlugin(ScrollTrigger);
    function start() {
      const lenis = new Lenis({
        autoRaf: false,
        lerp: 0.23,
        syncTouch: false,
        smoothWheel: !window.matchMedia("(pointer: coarse)").matches,
        stopInertiaOnNavigate: true,
      });
      const tick = (seconds) => lenis.raf(seconds * 1000);
      const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      // Keep fragment navigation native and discard any remaining wheel inertia first.
      function settleBeforeAnchor(event) {
        const anchor = event.target instanceof Element && event.target.closest('a[href^="#"]');
        if (anchor && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          lenis.scrollTo(window.scrollY, { immediate: true });
        }
      }

      function settleBeforeDialog() {
        lenis.scrollTo(window.scrollY, { immediate: true });
      }

      document.addEventListener("click", settleBeforeAnchor);
      main.addEventListener("portfolio:dialog-opening", settleBeforeDialog);

      const words = gsap.context((scope) => {
        for (const heading of main.querySelectorAll("[data-word-heading]")) {
          if (played.has(heading)) continue;

          ScrollTrigger.create({
            trigger: heading,
            start: "top 92%",
            once: true,
            onEnter: scope.add(null, () => {
              played.add(heading);
              if (heading.closest("section")?.matches(":focus-visible")) return;

              gsap.fromTo(heading.querySelectorAll("[data-word]"), { opacity: 0.68, y: 9 }, {
                opacity: 1,
                y: 0,
                duration: 0.42,
                stagger: 0.055,
                ease: "power3.out",
                clearProps: "opacity,transform",
              });
            }),
          });
        }
      }, main);

      const running = new Map();
      const groups = [...main.querySelectorAll("[data-motion-entrance]")].filter((item) => !played.has(item));
      const stopObserving = window.IntersectionObserver && Element.prototype.animate && inView(groups, (item) => {
        played.add(item);
        if (item.matches(":focus-within") || item.closest("section")?.matches(":focus-visible")) return;

        const hero = item.dataset.motionEntrance === "hero";
        const stagger = (Number(item.dataset.motionEntrance) % 3) || 0;
        const controls = animate(item, { opacity: [0.74, 1], transform: ["translateY(10px)", "translateY(0)"] }, {
          duration: hero ? 0.5 : 0.38,
          delay: stagger * 0.04,
          ease: [0.22, 1, 0.36, 1],
        });
        running.set(item, controls);
        controls.finished.then(() => {
          running.delete(item);
          item.style.removeProperty("opacity");
          item.style.removeProperty("transform");
        });
      }, { amount: 0.18 });

      function cancelEntrance(item) {
        running.get(item)?.cancel();
        running.delete(item);
        item.style.removeProperty("opacity");
        item.style.removeProperty("transform");
      }

      function revealFocused(event) {
        const item = event.target.closest("[data-motion-entrance]");
        if (item) cancelEntrance(item);
      }

      main.addEventListener("focusin", revealFocused);

      let active = true;
      document.fonts?.ready.then(() => {
        if (!active) return;
        lenis.resize();
        ScrollTrigger.refresh();
      });

      return () => {
        active = false;
        main.removeEventListener("focusin", revealFocused);
        main.removeEventListener("portfolio:dialog-opening", settleBeforeDialog);
        document.removeEventListener("click", settleBeforeAnchor);
        stopObserving?.();
        for (const item of running.keys()) cancelEntrance(item);
        words.revert();
        gsap.ticker.remove(tick);
        unsubscribe();
        lenis.destroy();
      };
    }

    let stop;
    function syncPreference() {
      stop?.();
      stop = preference.matches ? undefined : start();
    }

    preference.addEventListener("change", syncPreference);
    syncPreference();
    return () => {
      preference.removeEventListener("change", syncPreference);
      stop?.();
    };
  }, [rootId]);

  return null;
}
