"use client";

// @refresh reset
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { inView } from "motion";
import { animate } from "motion/mini";
import { reducedMotionQuery } from "./useReducedMotionPreference";

export default function ContentEntrance({ rootId = "portfolio-main" }) {
  const revealed = useRef(new WeakSet());

  useEffect(() => {
    const main = document.getElementById(rootId);
    if (!main) return;

    const preference = window.matchMedia(reducedMotionQuery);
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

      const scrollMotion = gsap.context((scope) => {
        const hero = main.querySelector("#home");
        if (hero) {
          const type = hero.querySelector("[data-hero-type]");
          const track = hero.querySelector("[data-hero-track]");
          const portrait = hero.querySelector("[data-hero-reveal]");

          if (!played.has(hero)) {
            played.add(hero);
            gsap.timeline({ defaults: { ease: "power3.out" } })
              .fromTo(portrait, { opacity: 0.58, clipPath: "inset(0 8% 0 8%)" }, {
                opacity: 1, clipPath: "inset(0 0% 0 0%)", duration: 0.66, clearProps: "opacity,clipPath",
              })
              .fromTo(hero.querySelectorAll("[data-hero-line]"), { opacity: 0.62, y: 14 }, {
                opacity: 1, y: 0, duration: 0.46, stagger: 0.06, clearProps: "opacity,transform",
              }, 0.07);
          }

          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: 0,
              end: () => `+=${Math.min(hero.offsetHeight * 0.49, 410)}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
            .to(type, { x: () => -Math.min(hero.clientWidth * 0.12, 120) }, 0)
            .to(track, { y: -24 }, 0);
        }

        for (const heading of main.querySelectorAll("[data-word-heading]")) {
          if (played.has(heading)) continue;

          ScrollTrigger.create({
            trigger: heading,
            start: "top 86%",
            once: true,
            onEnter: scope.add(null, () => {
              played.add(heading);
              if (heading.closest("section")?.matches(":focus-visible")) return;

              gsap.fromTo(heading.querySelectorAll("[data-word]"), { opacity: 0.64, y: 11 }, {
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

        main.querySelectorAll("[data-about-entrance]").forEach((item, index) => {
          if (played.has(item)) return;

          ScrollTrigger.create({
            trigger: item,
            start: "top 91%",
            once: true,
            onEnter: scope.add(null, () => {
              played.add(item);
              if (item.matches(":focus-within")) return;

              gsap.fromTo(item, { opacity: 0.65, y: 18 }, {
                opacity: 1,
                y: 0,
                delay: 0.16 + index * 0.09,
                duration: 0.5,
                ease: "power3.out",
                clearProps: "opacity,transform",
              });
            }),
          });
        });
      }, main);

      const running = new Map();
      const groups = [...main.querySelectorAll("[data-motion-entrance]")].filter((item) => !played.has(item));
      const stopObserving = window.IntersectionObserver && Element.prototype.animate && inView(groups, (item) => {
        played.add(item);
        if (item.matches(":focus-within") || item.closest("section")?.matches(":focus-visible")) return;

        const stagger = (Number(item.dataset.motionEntrance) % 3) || 0;
        const controls = animate(item, { opacity: [0.74, 1], transform: ["translateY(10px)", "translateY(0)"] }, {
          duration: 0.38,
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
        scrollMotion.revert();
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
