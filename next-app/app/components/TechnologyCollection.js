"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import Image from "next/image";
import useReducedMotionPreference from "./useReducedMotionPreference";
import styles from "./TechnologyCollection.module.css";

const transition = { type: "spring", duration: .5, bounce: .16 };

export default function TechnologyCollection({ categories }) {
  const [selection, select] = useState("All");
  const reducedMotion = useReducedMotionPreference();
  const active = categories.find(group => group.label === selection);
  const items = active?.tools ?? categories.flatMap(group => group.tools);

  return (
    <LayoutGroup id="technologies">
      <div className={styles.collection}>
        <div className={styles.filters} role="group" aria-label="Filter technologies">
          {["All", ...categories.map(group => group.label)].map(label => (
            <button key={label} type="button" onClick={() => select(label)} aria-pressed={selection === label}>
              <span className={styles.marker} aria-hidden="true" />
              {label}
              {selection === label && <motion.span aria-hidden="true" className={styles.indicator}
                layoutId={reducedMotion ? undefined : "selected"} transition={transition} />}
            </button>
          ))}
        </div>
        <div className={styles.showcase}>
          <span className="sr-only" role="status">{selection}, {items.length} technologies</span>
          <motion.ul className={styles.items} layout={reducedMotion ? false : "position"} aria-label={selection === "All" ? "All technologies" : selection}>
            {items.map(([label, icon], index) => (
              <motion.li key={icon} layout={reducedMotion ? false : "position"} transition={transition}
                initial={false} className={styles.item} style={{ "--item-index": index }}>
                <span className={styles.icon}>
                  <Image src={"/technology/" + icon + ".svg"} width={36} height={36} alt="" unoptimized />
                </span>
                <span>{label}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
    </LayoutGroup>
  );
}
