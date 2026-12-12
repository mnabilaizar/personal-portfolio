import { existsSync } from "node:fs";
import { join } from "node:path";
import { Fragment } from "react";
import Image from "next/image";
import Navigasi from "./components/Navigasi";
import HeroPortrait from "./components/HeroPortrait";
import SectionReveals from "./components/SectionReveals";
import CertificateGallery from "./components/CertificateGallery";
import { profile, navigation } from "./data/profile";
import { certificates } from "./data/certificates";
import { siteUrl } from "./data/site";
import styles from "./page.module.css";

function Section({ id, title, layout = "", children }) {
  return <section id={id} className={styles.section} tabIndex={-1} aria-labelledby={id + "-title"}>
    <div className={styles.container + " " + layout}>
      <h2 className={styles.heading} id={id + "-title"} data-reveal>{title}</h2>
      {children}
    </div>
  </section>;
}

function TechnologyList({ items, secondary = false }) {
  return <ul className={secondary ? styles.libraries : styles.tools} aria-label={secondary ? "Supporting libraries" : undefined}>
    {items.map(([label, icon]) => <li key={icon}>
      <span className={styles.techIcon}>
        <Image src={"/technology/" + icon + ".svg"} width={32} height={32} alt="" unoptimized />
      </span>
      {label}
    </li>)}
  </ul>;
}

export default function Home() {
  const project = profile.currentProject;
  const nameWords = profile.name.split(" ");
  const hasCv = existsSync(join(process.cwd(), "public", "cv.pdf"));
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education[0].institution },
    sameAs: profile.contacts.filter(({ url }) => url.startsWith("https:")).map(({ url }) => url),
    ...(siteUrl && { url: siteUrl.href }),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    <div className={styles.intro} aria-hidden="true">
      <span className={styles.monogram} />
    </div>
    <a className="skip-link" href="#portfolio-main">Skip to main content</a>
    <Navigasi items={navigation} />
    <SectionReveals>
      <section id="home" tabIndex={-1} className={styles.hero} aria-labelledby="nama">
        <HeroPortrait />
        <div className={styles.heroCopy}>
          <h1 id="nama" aria-label={profile.name} style={{ "--word-count": nameWords.length }}>
            <span aria-hidden="true">{nameWords.map((word, index) => (
              <Fragment key={index}>
                {index > 0 && " "}
                <span className={styles.wordMask} style={{ "--index": index }}>
                  <span className={styles.nameWord}>{word}</span>
                </span>
              </Fragment>
            ))}</span>
          </h1>
          <p className={styles.academic}>{profile.academic}</p>
          <p className={styles.focus + " " + styles.goldText}>{profile.focus}</p>
          <a className={styles.cta} href="#contact">Contact me <span className="link-arrow" data-direction="down" aria-hidden="true" /></a>
        </div>
      </section>

      <Section id="about" title="About me" layout={styles.aboutGrid}>
        <div className={styles.introduction} data-reveal>
          {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className={styles.aboutPortrait} data-reveal>
          <Image src="/portrait/potret-hutan.webp" alt="Izar standing with his arms folded on a forest trail."
            fill sizes="(max-width: 640px) 90vw, (max-width: 1200px) 37vw, 448px" />
        </div>
        <div className={styles.education} data-reveal>
          <h3>Education</h3>
          {profile.education.map((e) => <div key={e.institution}>
            <h4>{e.institution}</h4>
            {e.program && <p>{e.program}</p>}
            <p>{e.period}</p>
            {e.gpa && <p>GPA {e.gpa}</p>}
          </div>)}
        </div>
      </Section>

      <Section id="projects" title="Featured project">
        <article className={styles.project}>
          <div data-reveal>
            <h3 className={styles.goldText}>{project.name}</h3>
            <p className={styles.orgName}>{project.organization}</p>
            <p className={styles.status}><span aria-hidden="true" />{project.status}</p>
          </div>
          <div className={styles.projectRole} data-reveal>
            <h4>{project.role}</h4>
            <p>{project.description}</p>
          </div>
        </article>
      </Section>

      <Section id="tech-stack" title="Tech Stack">
        <div className={styles.skillGrid}>{profile.skills.map((group) => <article key={group.label} data-reveal>
          <h3>{group.label}</h3>
          <TechnologyList items={group.tools} />
          {group.libraries && <TechnologyList items={group.libraries} secondary />}
        </article>)}</div>
      </Section>

      <Section id="experience" title="Experience">
        <div className={styles.experience}>{profile.experience.map((org) => <article key={org.organization} data-reveal>
          <div><h3>{org.organization}</h3>{org.division && <p className={styles.division}>{org.division}</p>}</div>
          <div className={styles.roles}>{org.roles.map((role) => <div className={styles.role} key={role.title}>
            <h4>{role.title}</h4>
            <span className={styles.period}>{role.period}</span>
            <p>{role.contribution}</p>
          </div>)}</div>
        </article>)}</div>
      </Section>

      <Section id="certificates" title="Certificates"><CertificateGallery certificates={certificates} /></Section>

      <Section id="contact" title="Contact">
        <div className={styles.contactActions}>
          <ul className={styles.contacts}>{profile.contacts.map(({ label, icon, url }) => <li key={label}>
            <a href={url} aria-label={label === "Email" ? "Email " + url.slice(7) : label + " profile"}
              target={url.startsWith("https:") ? "_blank" : undefined} rel={url.startsWith("https:") ? "noopener noreferrer" : undefined}>
              <Image src={icon} width={20} height={20} alt="" unoptimized />
              <span className={styles.tooltip} aria-hidden="true">{label === "Email" ? url.slice(7) : label}</span>
            </a>
          </li>)}</ul>
          {hasCv && <a className={styles.download} href="/cv.pdf" download="Muhammad-Nabil-Aizar-Ramadhan-CV.pdf">Download CV</a>}
        </div>
        <footer className={styles.footer}><span>{profile.name}</span><a href="#home">Back to top <span aria-hidden="true">↑</span></a></footer>
      </Section>
    </SectionReveals>
  </>;
}
