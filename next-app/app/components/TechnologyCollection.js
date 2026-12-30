import Image from "next/image";
import styles from "./TechnologyCollection.module.css";

const points = Array.from({ length: 91 }, (_, index) => {
  const column = index % 13;
  const depth = Math.floor(index / 13);
  const scale = .63 + depth * .075;
  return {
    x: 110 + (column - 6) * 14 * scale + (depth - 3) * 4.2,
    y: 29 + depth * 8.5 + Math.sin(column * .54 + depth * .67) * 12 * scale,
    opacity: .3 + depth * .083,
    lift: 3.2 + depth * 1.4,
    phase: -(column * .54 + depth * .72),
    accent: (column + depth * 3) % 7 === 0,
  };
});

function Illustration({ data }) {
  return (
    <svg className={styles.illustration} viewBox="0 0 220 108" aria-hidden="true">
      {data ? points.map((point, index) => (
        <circle key={index} className={styles.point} data-gold={point.accent || undefined}
          cx={point.x} cy={point.y} r={point.accent ? 1.9 : 1.43}
          fill={point.accent ? "#f4dba6" : "#9a9da4"} opacity={point.opacity}
          style={{ "--lift": `${point.lift}px`, "--phase": `${point.phase}s`, "--brightness": point.opacity }} />
      )) : (
        <g strokeWidth="1">
          {[2, 1, 0].map(depth => (
            <g key={depth} transform={`translate(${depth * 5} ${depth * 19})`}>
              <g className={styles.plane} data-front={depth === 0 || undefined}
                style={{ "--lift": `${4 + depth * 2}px`, "--phase": `${depth * -2.5}s` }}>
                <path className={styles.planeFace} d="M25 32 105 8 180 32 100 57Z" />
                <path className={styles.planeGrid} d="m48 25 75 24m-48-32 75 24m-99 0 80-24m-55 32 80-24" />
              </g>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

export default function TechnologyCollection({ categories }) {
  return (
    <div className={styles.collection}>
      {categories.map(({ label, tools }, index) => {
        const illustrated = index === 1 || index === 2;
        return (
          <section key={label} className={styles.group} data-group={index} aria-label={label}>
            {illustrated ? (
              <div className={styles.scene} data-tech-scene data-ambient>
                <h3>{label}</h3>
                <Illustration data={index === 1} />
              </div>
            ) : <h3>{label}</h3>}
            <ul className={styles.items}>
              {tools.map(([name, icon], itemIndex) => (
                <li key={icon} className={styles.item} data-tech-item style={{ "--item-index": itemIndex }}>
                  <span className={styles.icon}><Image src={"/technology/" + icon + ".svg"} width={36} height={36} alt="" unoptimized /></span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
