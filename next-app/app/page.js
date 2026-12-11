import { Fragment } from "react";
import Image from "next/image";
import Navigasi from "./components/Navigasi";
import HeroPortrait from "./components/HeroPortrait";
import ContentEntrance from "./components/ContentEntrance";
import CertificateGallery from "./components/CertificateGallery";
import { profile, navigation } from "./data/profile";
import { certificates } from "./data/certificates";
import { siteUrl } from "./data/site";
import styles from "./page.module.css";

function Heading({ id, children }) {
  return <h2 id={id} className={styles.heading} data-word-heading aria-label={children}>
    <span aria-hidden="true">{children.split(" ").map((word, index) => (
      <Fragment key={index}>{index > 0 && " "}<span data-word>{word}</span></Fragment>
    ))}</span>
  </h2>;
}

function Section({ id, title, children }) {
  return <section id={id} className={styles.section} tabIndex={-1} aria-labelledby={id + "-title"}>
    <div className={styles.container}>
      <Heading id={id + "-title"}>{title}</Heading>
      {children}
    </div>
  </section>;
}

export default function Home() {
  const project = profile.currentProject;
  const words = profile.name.split(" ");
  const nameLines = [words.slice(0, 2), words.slice(2)];
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education[0].institution },
    sameAs: profile.contacts.filter(({ url }) => url.startsWith("https:")).map(({ url }) => url),
    ...(siteUrl && { url: siteUrl.href }),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    <div id="portfolio-intro" className={styles.intro} aria-hidden="true" suppressHydrationWarning>{profile.name}</div>
    <script dangerouslySetInnerHTML={{ __html: `try {
      const key = 'portfolio-intro-seen';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        if (!location.hash && !scrollY && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          document.getElementById('portfolio-intro').dataset.play = '';
        }
      }
    } catch {}` }} />
    <a className="skip-link" href="#portfolio-main">Skip to main content</a>
    <Navigasi items={navigation} />
    <main id="portfolio-main" tabIndex={-1}>
      <ContentEntrance />
      <section id="home" tabIndex={-1} className={styles.hero} aria-labelledby="nama">
        <HeroPortrait />
        <div className={styles.heroCopy}>
          <h1 id="nama" aria-label={profile.name}>
            <span className={styles.nameWords} aria-hidden="true">
              {nameLines.map((line) => <span key={line[0]} className={styles.nameLine}>
                {line.map((word) => <span key={word} data-hero-word>{word}</span>)}
              </span>)}
            </span>
          </h1>
          <p className={styles.academic}>{profile.academic}</p>
          <p className={styles.focus}>{profile.focus}</p>
          <a className={styles.cta} href="#kontak">Contact me <span className="link-arrow" data-direction="down" aria-hidden="true" /></a>
        </div>
      </section>

      <Section id="tentang" title="About me">
        <div className={styles.aboutGrid}>
          <div className={styles.introduction}>
            <p>{profile.about[0]}</p>
            <p>{profile.about[1]}</p>
          </div>
          <div className={styles.education}>
            <h3>Education</h3>
            {profile.education.map((e) => <div key={e.institution}>
              <h4>{e.institution}</h4>
              {e.program && <p>{e.program}</p>}
              <p>{e.period}</p>
            </div>)}
          </div>
        </div>
      </Section>

      <Section id="proyek" title="Featured project">
        <article className={styles.project}>
          <div>
            <p className={styles.status}><span aria-hidden="true" />{project.status}</p>
            <h3>{project.name}</h3>
            <p className={styles.orgName}>{project.organization}</p>
          </div>
          <div className={styles.projectRole}>
            <h4>{project.role}</h4>
            <p>{project.description}</p>
          </div>
        </article>
      </Section>

      <Section id="kemampuan" title="Tech Stack">
        <div className={styles.skillGrid}>{profile.skills.map((group) => <article key={group.label}>
          <h3>{group.label}</h3>
          <ul className={styles.tools}>{group.tools.map(([label, icon]) => <li key={icon}>
            <span className={styles.techIcon}><Image src={"/technology/" + icon + ".svg"} width={22} height={22} alt="" unoptimized /></span>{label}
          </li>)}</ul>
        </article>)}</div>
      </Section>

      <Section id="pengalaman" title="Experience">
        <div className={styles.experience}>{profile.experience.map((org) => <article key={org.organization}>
          <div><h3>{org.organization}</h3>{org.division && <p className={styles.division}>{org.division}</p>}</div>
          <div className={styles.roles}>{org.roles.map((role) => <details key={role.title}>
            <summary>
              <span>{role.title}</span>
              <span className={styles.period}>{role.period}</span>
              <span className={styles.chevron} aria-hidden="true" />
            </summary>
            <p>{role.contribution}</p>
          </details>)}</div>
        </article>)}</div>
      </Section>

      <Section id="sertifikat" title="Certificates"><CertificateGallery certificates={certificates} /></Section>

      <Section id="kontak" title="Contact">
        <ul className={styles.contacts}>{profile.contacts.map(({ label, icon, url }) => <li key={label}>
          <a href={url} aria-label={label === "Email" ? "Email " + url.slice(7) : label + " profile"}
            target={url.startsWith("https:") ? "_blank" : undefined} rel={url.startsWith("https:") ? "noopener noreferrer" : undefined}>
            <Image src={icon} width={20} height={20} alt="" unoptimized />
            <span className={styles.tooltip} aria-hidden="true">{label === "Email" ? url.slice(7) : label}</span>
          </a>
        </li>)}</ul>
        <footer className={styles.footer}><span>{profile.name}</span><a href="#home">Back to top <span aria-hidden="true">↑</span></a></footer>
      </Section>
    </main>
  </>;
}
