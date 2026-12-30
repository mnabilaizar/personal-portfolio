import styles from "../page.module.css";

export default function MetalMark() {
  return (
    <svg className={styles.markObject} viewBox="0 0 256 256" aria-hidden="true">
      <defs>
        <linearGradient id="mna-metal" x1="0%" x2="94%" y1="11%" y2="93%">
          <stop stopColor="#856744" />
          <stop offset=".28" stopColor="#d6b675" />
          <stop offset=".47" stopColor="#f4dba6" />
          <stop offset=".61" stopColor="#a38250" />
          <stop offset=".79" stopColor="#e5c992" />
          <stop offset="1" stopColor="#9d7949" />
        </linearGradient>
        <linearGradient id="mna-edge" x2="100%" y2="88%">
          <stop stopColor="#765835" />
          <stop offset=".46" stopColor="#392f22" />
          <stop offset="1" stopColor="#ab8a53" />
        </linearGradient>
        <linearGradient id="mna-reflection">
          <stop stopColor="#fff3d9" stopOpacity="0" />
          <stop offset=".49" stopColor="#fff3d9" stopOpacity=".56" />
          <stop offset="1" stopColor="#fff3d9" stopOpacity="0" />
        </linearGradient>
        <clipPath id="mna-face-clip"><use href="/mna-mark.svg#mna-shape" /></clipPath>
      </defs>
      <use href="/mna-mark.svg#mna-shape" transform="translate(8 9)" fill="#372a1c" />
      <use href="/mna-mark.svg#mna-sides" fill="url(#mna-edge)" />
      <use href="/mna-mark.svg#mna-shape" fill="url(#mna-metal)" stroke="#f4dba6" strokeOpacity=".6" strokeWidth=".75" />
      <g clipPath="url(#mna-face-clip)">
        <rect className={styles.markSheen} x="-87" y="-20" width="76" height="300" fill="url(#mna-reflection)" transform="skewX(-16)" />
      </g>
    </svg>
  );
}
