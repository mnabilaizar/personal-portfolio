import Image from "next/image";
import styles from "./TechnologyCollection.module.css";

const points = Array.from({ length: 112 }, (_, index) => {
  const x = index % 14;
  const z = Math.floor(index / 14);
  const scale = .66 + z * .056;
  return {
    x: 108 + (x - 6.5) * 14 * scale + (z - 3.5) * 2.9,
    y: 24 + z * 8.5 + Math.sin(x * .56 + z * .73) * 13 * scale,
    opacity: .35 + z * .062,
    accent: (x + z * 3) % 7 === 0,
  };
});

function Illustration({ data }) {
  return (
    <svg className={styles.illustration} viewBox="0 0 220 112" aria-hidden="true">
      {data ? <g className={styles.pointWave}>
        {points.map((p, index) => <circle key={index} cx={p.x} cy={p.y} r={p.accent ? 1.65 : 1.17}
          fill={p.accent ? "#d6b675" : "#8a8c90"} opacity={p.opacity}/>)}
      </g> : <g className={styles.planes} fill="none" strokeWidth="1">
        <path d="M42 67l78-24 65 23-78 28z M42 67v12l65 25 78-28V66" stroke="#535456"/>
        <path d="M37 48l78-24 65 23-78 28z M37 48v12l65 25 78-28V47" stroke="#86878a"/>
        <path d="M32 28l78-23 65 23-78 28z M32 28v12l65 25 78-28V28" stroke="#d6b675" opacity=".8"/>
        <path d="M55 21l65 22 M82 12l65 22 M54 36l77-24 M76 47l77-26" stroke="#706653"/>
      </g>}
    </svg>
  );
}

export default function TechnologyCollection({ categories }) {
  return (
    <div className={styles.collection} data-ambient>
      {categories.map(({ label, tools }, index) => (
        <section key={label} className={styles.group} data-group={index} aria-label={label}>
          <h3>{label}</h3>
          {(index === 1 || index === 2) && <Illustration data={index === 1} />}
          <ul className={styles.items}>
            {tools.map(([name, icon], itemIndex) => (
              <li key={icon} className={styles.item} data-tech-item style={{ "--item-index": itemIndex }}>
                <span className={styles.icon}><Image src={"/technology/" + icon + ".svg"} width={36} height={36} alt="" unoptimized /></span>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
