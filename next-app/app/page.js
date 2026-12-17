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

function RevealHeading({ text }) {
  return <span className={styles.headingWords} aria-hidden="true">
    {text.split(" ").map((word, index) => <Fragment key={index}>
      {index > 0 && " "}
      <span className={styles.wordMask} style={{ "--index": index }}><span>{word}</span></span>
    </Fragment>)}
  </span>;
}

function Section({ id, title, layout = "", children }) {
  return <section id={id} className={styles.section} tabIndex={-1} aria-labelledby={id + "-title"}>
    <div className={styles.container + " " + layout}>
      <h2 className={styles.heading} id={id + "-title"} aria-label={title} data-reveal><RevealHeading text={title} /></h2>
      {children}
    </div>
  </section>;
}

function TechnologyList({ items }) {
  return <ul className={styles.tools}>
    {items.map(([label, icon], index) => <li key={icon} style={{ "--index": index }}>
      <span className={styles.techIcon}>
        <Image src={"/technology/" + icon + ".svg"} width={32} height={32} alt="" unoptimized />
      </span>
      {label}
    </li>)}
  </ul>;
}

function ContactLinks({ compact = false }) {
  return <ul className={styles.contacts + (compact ? " " + styles.compactContacts : "")}>
    {profile.contacts.map(({ label, icon, url }) => {
      const isExternal = url.startsWith("https:");
      return <li key={label}>
        <a href={url} aria-label={compact ? label : undefined}
          target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
          <Image src={icon} width={20} height={20} alt="" unoptimized />
          <span className={compact ? styles.tooltip : undefined} aria-hidden={compact || undefined}>{label}</span>
          {!compact && <span className="link-arrow" data-direction="external" aria-hidden="true" />}
        </a>
      </li>;
    })}
  </ul>;
}

function ProjectFlow() {
  return <figure className={styles.projectVisual} data-ambient data-reveal>
    <div className={styles.flowWindow}>
      <div className={styles.windowBar} aria-hidden="true"><i /><i /><i /></div>
      <div className={styles.flowBody}>
        <svg viewBox="0 0 600 216" preserveAspectRatio="none" className={styles.flowLines} aria-hidden="true">
          <path d="M67 47 H159 C220 47 209 108 270 108 H329 C393 108 384 170 447 170 H533" />
          <path className={styles.flowPulse} d="M67 47 H159 C220 47 209 108 270 108 H329 C393 108 384 170 447 170 H533" />
        </svg>
        <ol className={styles.flowSteps}>
          <li><span aria-hidden="true" />Competition</li>
          <li><span aria-hidden="true" />Registration</li>
          <li><span aria-hidden="true" />Verification</li>
        </ol>
      </div>
    </div>
    <figcaption>Competition registration flow · Concept diagram</figcaption>
  </figure>;
}

export default function Home() {
  const project = profile.currentProject;
  const nameLines = ["Muhammad Nabil", "Aizar Ramadhan"];
  const hasCv = existsSync(join(process.cwd(), "public", "cv.pdf"));
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education[0].institution },
    sameAs: profile.contacts.filter(({ url }) => url.startsWith("https:")).map(({ url }) => url),
    url: siteUrl.href,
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
        <div className={styles.horizon} aria-hidden="true" />
        <canvas className={styles.wave} aria-hidden="true" />
        <HeroPortrait />
        <div className={styles.heroCopy}>
          <h1 id="nama" aria-label={profile.name}>
            <span aria-hidden="true">{nameLines.map((line, lineIndex) => <Fragment key={line}>
              {lineIndex > 0 && " "}
              <span className={styles.nameLine}>{line.split(" ").map((word, index) => <Fragment key={word}>
                {index > 0 && " "}
                <span className={styles.wordMask} style={{ "--index": lineIndex * 2 + index }}>
                  <span className={styles.nameWord}>{word}</span>
                </span>
              </Fragment>)}</span>
            </Fragment>)}</span>
          </h1>
          <p className={styles.academic}>{profile.academic}</p>
          <p className={styles.focus}>{profile.focus}</p>
        </div>
        <a className={styles.scrollCue} href="#about" aria-label="Scroll to About me" />
      </section>

      <Section id="about" title="About me" layout={styles.aboutGrid}>
        <div className={styles.introduction} data-reveal>
          <p>I’m {profile.name}, an Information Systems and Technology student at Institut Teknologi Bandung (ITB). I’m interested in <em>data science</em> and <em>web development</em>, particularly in how data informs decisions and how software helps people act on them.</p>
          <p>At ITB, I’ve worked on programming, database design, and data analysis through academic projects. Outside class, I lead development of a competition website for SRE UI, working across the frontend and backend.</p>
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
        <div className={styles.aboutActions} data-reveal>
          <ContactLinks compact />
          {hasCv && <a className={styles.download} href="/cv.pdf" download>Download CV</a>}
        </div>
      </Section>

      <Section id="projects" title="Featured project" layout={styles.work}>
        <article className={styles.project} data-reveal>
            <h3>{project.name}</h3>
            <p className={styles.orgName}>{project.organization}</p>
            <p className={styles.status}><span aria-hidden="true" />{project.status}</p>
          <div className={styles.projectRole}>
            <h4>{project.role}</h4>
            <p>{project.description}</p>
          </div>
        </article>
        <ProjectFlow />
      </Section>

      <Section id="tech-stack" title="Tech Stack">
        <div className={styles.skillGrid}>{profile.skills.map((group, index) => <article key={group.label} data-reveal>
          <h3><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{group.label}</h3>
          <TechnologyList items={group.tools} />
        </article>)}</div>
      </Section>

      <Section id="experience" title="Experience">
        <div className={styles.experience}>{profile.experience.map((org, index) => <article key={org.organization} data-reveal style={{ "--index": index }}>
          <div className={styles.organization}>
            <h3>{org.organization}</h3>
            {org.division && <p className={styles.division}>{org.division}</p>}
          </div>
          {org.roles.map((role) => <details className={styles.role} key={role.title} data-reveal>
            <summary>
              <span className={styles.roleTitle}>{role.title}</span>
              <span className={styles.period}>{role.period}</span>
              <span className={styles.chevron} aria-hidden="true" />
            </summary>
            <p>{role.contribution}</p>
          </details>)}
        </article>)}</div>
      </Section>

      <Section id="certificates" title="Certificates"><CertificateGallery certificates={certificates} /></Section>

      <Section id="contact" title="Contact">
        <ContactLinks />
        <footer className={styles.footer} data-ambient><span>{profile.name}</span><a href="#home">Back to top <span className="link-arrow" data-direction="up" aria-hidden="true" /></a></footer>
      </Section>
    </SectionReveals>
  </>;
}
