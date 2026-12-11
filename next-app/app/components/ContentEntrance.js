"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { reducedMotionQuery } from "./useReducedMotionPreference";

// Page through fitted sections. Oversized sections keep their native scroll.
function completeSectionScroll(main) {
  let origin;
  let touch;
  let distance = 0;
  let timer;
  let wheelMoved = false;

  function clear() {
    clearTimeout(timer);
    origin = null;
    touch = null;
    distance = 0;
    wheelMoved = false;
  }
  function fittedSection(target) {
    if (target.closest("dialog")) return null;
    const section = target.closest("main > section");
    const rect = section?.getBoundingClientRect();
    return rect && Math.abs(rect.top) <= 1 && rect.height <= window.innerHeight + 1 ? section : null;
  }
  function neighbor(section, delta) {
    const target = delta > 0 ? section.nextElementSibling : section.previousElementSibling;
    return target?.matches("section") ? target : null;
  }
  function finishSwipe() {
    const section = origin;
    const delta = distance;
    clear();
    if (section && Math.abs(section.getBoundingClientRect().top) <= 1) {
      neighbor(section, delta)?.scrollIntoView({ behavior: "smooth" });
    }
  }
  function afterScroll() {
    if (!origin || touch || wheelMoved) return;
    clearTimeout(timer);
    timer = setTimeout(finishSwipe, 140);
  }
  function onWheel(event) {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        event.target.closest("dialog") || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const section = fittedSection(event.target);
    if (!wheelMoved && (!section || !neighbor(section, event.deltaY))) return;
    event.preventDefault();
    clearTimeout(timer);
    timer = setTimeout(clear, 180);
    if (wheelMoved) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    distance += event.deltaY * unit;
    if (Math.abs(distance) < 40) return;
    wheelMoved = true;
    neighbor(section, distance)?.scrollIntoView({ behavior: "smooth" });
  }
  function onTouchStart(event) {
    clear();
    if (event.touches.length !== 1) return;
    origin = fittedSection(event.target);
    if (origin) touch = event.touches[0];
  }
  function onTouchEnd(event) {
    if (!touch) return;
    const startX = touch.clientX;
    const point = event.changedTouches[0];
    distance = touch.clientY - point.clientY;
    touch = null;
    if (Math.abs(distance) < Math.max(80, Math.abs(point.clientX - startX) * 2)) clear();
    else afterScroll();
  }

  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  main.addEventListener("wheel", onWheel, { ...options, passive: false });
  main.addEventListener("touchstart", onTouchStart, options);
  main.addEventListener("touchend", onTouchEnd, options);
  main.addEventListener("touchcancel", clear, options);
  document.addEventListener("scroll", afterScroll, options);
  document.addEventListener("keydown", clear, options);
  document.addEventListener("pointerdown", clear, options);
  window.addEventListener("hashchange", clear, options);
  return () => {
    listeners.abort();
    clear();
  };
}

export default function ContentEntrance() {
  const revealed = useRef(new WeakSet());

  useEffect(() => {
    const main = document.getElementById("portfolio-main");
    if (!main || !window.IntersectionObserver) return;

    const hero = main.querySelector("#home");
    const marquee = hero.querySelector("[data-marquee]");
    const media = gsap.matchMedia();
    media.add({ motion: "(prefers-reduced-motion: no-preference)", reduced: reducedMotionQuery }, (context) => {
      if (!context.conditions.motion) return;
      const stopScroll = completeSectionScroll(main);
      let inHero = false;
      function syncMarquee() {
        marquee.dataset.running = String(inHero && !document.hidden);
      }

      context.add("enter", (element) => {
        if (revealed.current.has(element)) return;
        revealed.current.add(element);
        const targets = element === hero
          ? hero.querySelectorAll("[data-hero-reveal], [data-hero-word]")
          : element.querySelectorAll("[data-word]");
        gsap.fromTo(targets, { y: 5, opacity: 0.78 }, {
          y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity",
        });
      });
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === hero) {
            inHero = entry.intersectionRatio > 0;
            syncMarquee();
          }
          if (entry.intersectionRatio > 0) {
            context.enter(entry.target);
            if (entry.target !== hero) observer.unobserve(entry.target);
          }
        }
      }, { threshold: [0, 0.01] });
      observer.observe(hero);
      main.querySelectorAll("[data-word-heading]").forEach((heading) => observer.observe(heading));
      document.addEventListener("visibilitychange", syncMarquee);
      return () => {
        stopScroll();
        observer.disconnect();
        document.removeEventListener("visibilitychange", syncMarquee);
        delete marquee.dataset.running;
      };
    });
    return () => media.revert();
  }, []);

  return null;
}
