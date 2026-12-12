"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import useReducedMotionPreference from "./useReducedMotionPreference";
import styles from "./Navigasi.module.css";

const mobileQuery = "(max-width: 820px)";
const menuId = "navigasi-utama";
const markId = "behind-the-mark";

export default function Navigasi({ items }) {
  const homeId = items[0].id;
  const [activeId, setActiveId] = useState(homeId);
  const [isOpen, setIsOpen] = useState(false);
  const reduceMotion = useReducedMotionPreference();
  const headerRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const sections = items
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean);
    const scrollingElement = document.scrollingElement;
    let frame = 0;

    function updateActiveSection() {
      frame = 0;
      const headerBottom = headerRef.current.getBoundingClientRect().bottom;
      const activationLine =
        headerBottom + Math.min(window.innerHeight * 0.18, 112);
      const isAtEnd =
        scrollingElement.scrollTop > 0 &&
        scrollingElement.scrollTop + scrollingElement.clientHeight >=
          scrollingElement.scrollHeight - 2;

      let section;
      if (isAtEnd) {
        const hash = window.location.hash;
        // Short final sections can leave the requested anchor below the header.
        section =
          sections.find(
            (entry) =>
              `#${entry.id}` === hash &&
              entry.getBoundingClientRect().top >= headerBottom,
          ) ?? sections.at(-1);
      } else {
        section = sections.findLast(
          (entry) => entry.getBoundingClientRect().top <= activationLine,
        );
      }

      setActiveId(section?.id ?? homeId);
    }

    function scheduleUpdate() {
      if (!frame) {
        frame = window.requestAnimationFrame(updateActiveSection);
      }
    }

    function handleHashChange() {
      const hashId = window.location.hash.slice(1);
      const match = items.find(({ legacyId }) => legacyId && legacyId === hashId);
      if (match) {
        window.history.replaceState(window.history.state, "", "#" + match.id);
        const target = document.getElementById(match.id);
        target?.scrollIntoView({ behavior: "instant" });
        target?.focus({ preventScroll: true });
      }
      scheduleUpdate();
    }

    const resizeObserver = window.ResizeObserver ? new ResizeObserver(scheduleUpdate) : null;
    resizeObserver?.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [homeId, items]);

  useEffect(() => {
    if (!isOpen) return;

    const mobile = window.matchMedia(mobileQuery);

    function closeFromOutside(event) {
      if (!headerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        toggleRef.current.focus();
      }
    }

    function closeOnDesktop(event) {
      if (!event.matches) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeOnEscape);
    mobile.addEventListener("change", closeOnDesktop);

    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeOnEscape);
      mobile.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  function followAnchor(event, id) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    setActiveId(id);
    setIsOpen(false);
    document.getElementById(id)?.focus({ preventScroll: true });
  }

  return (
    <header className={styles.header} ref={headerRef}>
      <button type="button" className={styles.mark} popoverTarget={markId}
        aria-label="Behind the mark" onClick={() => setIsOpen(false)}>
        <span aria-hidden="true" />
      </button>
      <div popover="auto" id={markId} className={styles.markPopover} role="region" aria-labelledby={markId + "-title"}>
        <div className={styles.markHeading}>
          <h2 id={markId + "-title"}>Behind the mark</h2>
          <button type="button" popoverTarget={markId} popoverTargetAction="hide" aria-label="Close behind the mark">×</button>
        </div>
        <p>MNA stands for Muhammad, Nabil, and Aizar. I see the break in the diagonal as a reminder that progress comes in small steps. The infinity-like shape reflects how I learn, build, and refine in cycles.</p>
      </div>
      <nav className={styles.navigasi} aria-label="Main navigation">
        <span className={styles.current}>{items.find(({ id }) => id === activeId)?.label}</span>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen((open) => !open)}
          ref={toggleRef}
        >
          {isOpen ? "Close" : "Menu"}
        </button>

        <ul id={menuId} className={styles.tautan} data-open={isOpen}>
          {items.map(({ id, label }) => (
            <li key={id}>
              <a
                href={"#" + id}
                aria-current={activeId === id ? "location" : undefined}
                onClick={(event) => followAnchor(event, id)}
              >
                  {activeId === id && <motion.span aria-hidden="true" className={styles.activeIndicator}
                    layoutId={reduceMotion ? undefined : "active-section"}
                    transition={{ layout: { duration: .24, ease: [0.22, 1, 0.36, 1] } }} />}
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
