import { Fragment } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import ContentEntrance from "./components/ContentEntrance";
import CertificateGallery from "./components/CertificateGallery";
import Navigasi from "./components/Navigasi";
import { certificates } from "./data/certificates";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import styles from "./page.module.css";

const navigation = [
  { id: "home", label: "Beranda" },
  { id: "tentang", label: "Tentang" },
  { id: "kemampuan", label: "Kemampuan" },
  { id: "pengalaman", label: "Pengalaman" },
  { id: "sertifikat", label: "Sertifikat" },
  { id: "personal", label: "Di luar kampus" },
  { id: "kontak", label: "Kontak" },
];

const month = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function ExperiencePeriod({ start, end }) {
  const sameYear = end && start.slice(0, 4) === end.slice(0, 4);
  const startFormat = sameYear ? month : monthAndYear;

  return (
    <p className={styles.experiencePeriod}>
      <time dateTime={start}>{startFormat.format(new Date(start))}</time>
      {"–"}
      {end ? <time dateTime={end}>{monthAndYear.format(new Date(end))}</time> : "sekarang"}
    </p>
  );
}

function SocialLinks({ contacts, label, secondary = false }) {
  return (
    <ul className={styles.contactLinks} aria-label={label} role="list">
      {contacts.map(({ label, icon, url }) => (
        <li key={label}>
          <a href={url} className={secondary && label === "Instagram" ? styles.secondaryContact : undefined}>
            <Image src={icon} alt="" width={20} height={20} unoptimized />
            <span>{label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function HeroPhoto() {
  const alt = "Potret Muhammad Nabil Aizar Ramadhan mengenakan kacamata hitam";
  const { props: desktop } = getImageProps({
    alt,
    src: "/portrait/izar-hero-scene.webp",
    width: 1600,
    height: 1108,
    sizes: "(max-width: 1080px) 720px, 64vw",
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: mobile } = getImageProps({
    alt,
    src: "/portrait/izar-hero-mobile.webp",
    width: 920,
    height: 1419,
    sizes: "(max-width: 500px) 445px, 100vw",
  });

  return (
    <div className={styles.heroVisual}>
      <picture className={styles.heroScene}>
        <source media="(max-width: 680px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
        <img {...desktop} alt={alt} className={styles.heroPhoto} />
      </picture>
    </div>
  );
}

function SectionHeading({ id, children, personal = false }) {
  return (
    <h2
      id={id}
      className={personal ? `${styles.sectionTitle} ${styles.personalTitle}` : styles.sectionTitle}
      aria-label={children}
      data-word-heading
    >
      <span aria-hidden="true">
        {children.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className={styles.headingWord} data-word>{word}</span>
          </Fragment>
        ))}
      </span>
    </h2>
  );
}

export default function Home() {
  const { institution, program } = profile.education[0];
  const [first, middle, ...rest] = profile.name.split(" ");
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.nickname,
    affiliation: { "@type": "CollegeOrUniversity", name: institution },
    sameAs: profile.contacts.map(({ url }) => url),
    ...(siteUrl && { url: siteUrl.href, image: new URL("/portrait/izar-original.webp", siteUrl).href }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <a className="skip-link" href="#home">Lewati ke konten</a>
      <Navigasi items={navigation} name={profile.name} monogram={profile.monogram} />

      <main id="portfolio-main">
        <ContentEntrance />
        <section id="home" aria-labelledby="home-title" tabIndex={-1} className={styles.hero}>
          <HeroPhoto />
          <div className={`${styles.container} ${styles.heroInner}`}>
            <div className={styles.heroIdentity}>
              <p className={styles.heroEducation}>Mahasiswa {program} · ITB</p>
              <h1 id="home-title">
                <span>{first} {middle}</span>{" "}<span>{rest.join(" ")}</span>
              </h1>
            </div>
            <div className={styles.heroDetails}>
              <p className={styles.heroSummary}>{profile.introduction}</p>
              <div className={styles.heroActions}>
                <a className={styles.primaryAction} href="#kontak">Hubungi saya</a>
                <SocialLinks contacts={profile.contacts.filter(({ label }) => label !== "Instagram")} label="Tautan profesional" />
              </div>
            </div>
          </div>
        </section>

        <div className={styles.container}>
          <section id="tentang" aria-labelledby="about-title" tabIndex={-1} className={styles.section}>
            <SectionHeading id="about-title">Tentang saya</SectionHeading>
            <div className={styles.aboutGrid} data-motion-entrance="">
              <div className={styles.aboutCopy}>
                {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <div>
                <h3 className={styles.detailHeading}>Pendidikan</h3>
                <ul className={styles.educationList} role="list">
                  {profile.education.map(({ institution, program, from, to, estimatedGraduation, gpa }) => (
                    <li key={institution} className={styles.educationRow}>
                      <div>
                        <h4>{institution}</h4>
                        {program && <p>{program}</p>}
                      </div>
                      <div className={styles.educationMeta}>
                        <p>
                          <time dateTime={from}>{from}</time>{"–"}<time dateTime={to}>{to}</time>
                          {estimatedGraduation && <span>Perkiraan lulus</span>}
                        </p>
                        {gpa && <p className={styles.gpa}>IPK {gpa}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="kemampuan" aria-labelledby="skills-title" tabIndex={-1} className={styles.section}>
            <SectionHeading id="skills-title">Kemampuan dan perangkat</SectionHeading>
            <div className={styles.skillGroups}>
              {profile.skills.map(({ label, description, tools }) => (
                <div className={styles.skillGroup} key={label} data-motion-entrance="">
                  <div>
                    <h3>{label}</h3>
                    <p>{description}</p>
                  </div>
                  <ul className={styles.technologyList} role="list">
                    {tools.map(({ name, icon, iconWidth = 26 }) => (
                      <li key={icon}>
                        <div className={styles.technologyIcon}>
                          <Image src={`/technology/${icon}.svg`} alt="" width={iconWidth} height={26} data-icon={icon} unoptimized />
                        </div>
                        <span>{name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section id="pengalaman" aria-labelledby="experience-title" tabIndex={-1} className={styles.section}>
            <SectionHeading id="experience-title">Pengalaman</SectionHeading>
            <ol className={styles.timeline} role="list">
              {profile.experience.map(({ organization, division, description, roles }) => (
                <li key={organization} className={styles.experienceEntry}>
                  <div className={styles.organization}>
                    <h3>{organization}</h3>
                    {division && <p>{division}</p>}
                    {description && <p>{description}</p>}
                  </div>
                  {roles.map(({ title, start, end, highlights, type }) => (
                    <div key={title} className={styles.experienceRole}>
                      <div>
                        <h4>{title}</h4>
                        {type && <p className={styles.roleType}>{type}</p>}
                      </div>
                      <ExperiencePeriod start={start} end={end} />
                      <ul className={styles.experiencePoints} role="list">
                        {highlights.map((point) => <li key={point}>{point}</li>)}
                      </ul>
                    </div>
                  ))}
                </li>
              ))}
            </ol>
          </section>

          <section id="sertifikat" aria-labelledby="certificates-title" tabIndex={-1} className={styles.section}>
            <CertificateGallery certificates={certificates}>
              <SectionHeading id="certificates-title">Sertifikat</SectionHeading>
            </CertificateGallery>
          </section>

          <section id="personal" aria-labelledby="personal-title" tabIndex={-1} className={styles.section}>
            <SectionHeading id="personal-title" personal>Di luar kampus</SectionHeading>
            <p className={styles.personalSummary}>Saya suka naik gunung dan mendengarkan musik di waktu luang.</p>
            <Link href="/tentang-saya" className={styles.textLink}>Lihat hobi dan foto pendakian</Link>
          </section>

          <section id="kontak" aria-labelledby="contact-title" tabIndex={-1} className={`${styles.section} ${styles.contact}`}>
            <SectionHeading id="contact-title">Kontak</SectionHeading>
            <SocialLinks contacts={profile.contacts} label="Kontak dan media sosial" secondary />
          </section>
        </div>
      </main>

      <footer className={`${styles.container} ${styles.footer}`}>
        <p>{profile.name} · {profile.portfolioYear}</p>
        <a className={styles.textLink} href="#home">Kembali ke atas</a>
      </footer>
    </>
  );
}
