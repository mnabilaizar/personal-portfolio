"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import useReducedMotionPreference from "./useReducedMotionPreference";
import styles from "./Navigasi.module.css";

const menu = [
  ["about", "About"],
  ["projects", "Work"],
  ["experience", "Experience"],
  ["contact", "Contact"],
];

export default function Navigasi({ items, hasWork }) {
  const [active, setActive] = useState("home");
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const navigation = useRef(null);
  const toggle = useRef(null);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const sections = items.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const certificates = sections.find(section => section.id === "certificates");
    let frame = 0;

    function update() {
      frame = 0;
      const line = Math.min(innerHeight * .33, 240);
      const current = sections.findLast(section => section.getBoundingClientRect().top <= line);
      const contactTop = sections.at(-1)?.getBoundingClientRect().top;
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const anchoredAtCertificates = location.hash === "#certificates" &&
        certificates?.getBoundingClientRect().top > -8;
      const reachedContact = atEnd && !anchoredAtCertificates &&
        (contactTop < innerHeight * .74 || (location.hash === "#contact" && contactTop < innerHeight));
      const id = reachedContact ? "contact" : current?.id;
      setActive(({ "tech-stack": "projects", certificates: "experience" })[id] ?? id ?? "home");
      setCompact(scrollY > 32);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function restoreAnchor() {
      const hash = location.hash.slice(1);
      const previous = !hasWork && ["projects", "proyek"].includes(hash)
        ? { id: "tech-stack" }
        : items.find(item => item.legacyId === hash);
      if (previous) {
        history.replaceState(history.state, "", "#" + previous.id);
        document.getElementById(previous.id)?.scrollIntoView({ behavior: "instant" });
      }
      schedule();
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    addEventListener("hashchange", restoreAnchor);
    restoreAnchor();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      removeEventListener("hashchange", restoreAnchor);
    };
  }, [items, hasWork]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (event.type === "keydown") {
        if (event.key !== "Escape") return;
        toggle.current.focus();
      } else if (navigation.current.contains(event.target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);

  function follow(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setOpen(false);
    document.getElementById(id)?.focus({ preventScroll: true });
  }

  return (
    <header className={styles.header} data-compact={compact}>
      <nav ref={navigation} aria-label="Main navigation" className={styles.nav}>
        <a href="#home" className={styles.mark} aria-label="MNA, back to home" onClick={event => follow(event, "home")} />
        <button type="button" ref={toggle} className={styles.toggle} aria-expanded={open}
          aria-controls="portfolio-navigation" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <ul id="portfolio-navigation" className={styles.links} data-open={open}>
          {menu.filter(([id]) => id !== "projects" || hasWork).map(([id, label]) => <li key={id}>
            <a href={"#" + id} aria-current={active === id ? "location" : undefined} onClick={event => follow(event, id)}>
              {label}
              {active === id && <motion.span className={styles.activeLine} aria-hidden="true"
                layoutId={reducedMotion ? undefined : "active-navigation"}
                transition={{ duration: .3, ease: [.22, 1, .36, 1] }} />}
            </a>
          </li>)}
        </ul>
      </nav>
    </header>
  );
}
