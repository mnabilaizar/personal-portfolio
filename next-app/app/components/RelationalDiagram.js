"use client";

import { useState } from "react";
import styles from "./RelationalDiagram.module.css";

const entities = [
  { name: "Customer", x: 18, y: 24 },
  { name: "Traveler", x: 18, y: 73 },
  { name: "Booking", x: 50, y: 49 },
  { name: "Flight", x: 82, y: 19 },
  { name: "Hotel", x: 82, y: 49 },
  { name: "Payment", x: 82, y: 79 },
];

export default function RelationalDiagram() {
  const [selected, select] = useState(null);
  const [hovered, hover] = useState(null);
  const [focused, focus] = useState(null);
  const active = hovered ?? focused ?? selected;
  const booking = entities[2];

  return (
    <figure className={styles.figure} data-ambient>
      <div className={styles.surface} role="group" aria-label="Conceptual database entities">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {entities.filter(entity => entity !== booking).map(entity => {
            const path = `M ${entity.x} ${entity.y} C 50 ${entity.y}, ${entity.x} 49, 50 49`;
            const linked = active === entity.name || active === "Booking";
            return <g key={entity.name} data-linked={linked}>
              <path d={path} />
              {linked && <path d={path} pathLength="100" className={styles.pulse} />}
            </g>;
          })}
        </svg>
        {entities.map(({ name, x, y }) => (
          <button type="button" key={name} style={{ left: x + "%", top: y + "%" }}
            aria-pressed={selected === name} data-highlight={active === name}
            onPointerEnter={event => { if (event.pointerType === "mouse") hover(name); }}
            onPointerLeave={() => hover(null)}
            onFocus={() => focus(name)} onBlur={() => focus(null)}
            onClick={() => select(selected === name ? null : name)}>
            {name}
          </button>
        ))}
      </div>
      <figcaption>Conceptual data model</figcaption>
    </figure>
  );
}
