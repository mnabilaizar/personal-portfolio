"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Navigasi.module.css";

const menuId = "navigasi-utama";

export default function Navigasi({ items }) {
  const homeId = items[0].id;
  const [activeId, setActiveId] = useState(homeId);
  const menuRef = useRef(null);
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

    const resizeObserver = window.ResizeObserver ? new ResizeObserver(scheduleUpdate) : null;
    resizeObserver?.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
    };
  }, [homeId, items]);

  useEffect(() => {
    function closeFromOutside(event) {
      if (menuRef.current.open && !headerRef.current.contains(event.target)) {
        menuRef.current.open = false;
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape" && menuRef.current.open) {
        event.preventDefault();
        menuRef.current.open = false;
        toggleRef.current.focus();
      }
    }

    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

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
    menuRef.current.open = false;
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.focus({ preventScroll: true });
    });
  }

  return (
    <header className={styles.header} ref={headerRef}>
      <nav aria-label="Main navigation">
        <details ref={menuRef} className={styles.menu}>
          <summary ref={toggleRef} className={styles.toggle} aria-controls={menuId}>
            <span className={styles.srOnly}>Sections, current section: </span>
            {items.find(({ id }) => id === activeId)?.label}
            <span className={styles.chevron} aria-hidden="true" />
          </summary>
          <ul id={menuId} className={styles.links}>
            {items.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={"#" + id}
                  aria-current={activeId === id ? "location" : undefined}
                  onClick={(event) => followAnchor(event, id)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}
