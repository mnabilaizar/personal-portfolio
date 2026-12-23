import { existsSync } from "node:fs";
import { join } from "node:path";
import { Fragment } from "react";
import Image from "next/image";
import Navigasi from "./components/Navigasi";
import HeroPortrait from "./components/HeroPortrait";
import SectionReveals from "./components/SectionReveals";
import CertificateGallery from "./components/CertificateGallery";
import TechnologyCollection from "./components/TechnologyCollection";
import RelationalDiagram from "./components/RelationalDiagram";
import { profile, navigation } from "./data/profile";
import { publicProjects } from "./data/projects";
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

export default function Home() {
  const hasWork = publicProjects.length > 0;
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
    <Navigasi items={navigation} hasWork={hasWork} />
    <SectionReveals>
      <section id="home" tabIndex={-1} className={styles.hero} aria-labelledby="nama">
        <div className={styles.horizon} aria-hidden="true" />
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
          <p>I study Information Systems and Technology at Institut Teknologi Bandung, with a particular interest in <em>data science</em> and <em>web development</em>.</p>
          <p>At ITB, I’ve designed relational databases, built software in Java, and analyzed data with Python. I’m interested in the decisions that shape a system, including how its data is organized and how people use it.</p>
        </div>
        <figure className={styles.aboutPortrait} data-reveal>
          <div className={styles.portraitFrame}>
            <Image src="/portrait/potret-hutan.webp" alt="Izar standing on a forest trail."
              fill sizes="(max-width: 640px) 90vw, (max-width: 1200px) 37vw, 448px" />
          </div>
        </figure>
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

      {hasWork && <Section id="projects" title="Selected Work">
        {publicProjects.map(project => (
          <article className={styles.work} key={project.name} data-reveal>
            <div>
              <h3>{project.name}</h3>
              <p>{project.category} · {project.discipline}</p>
              <p>{project.course}</p>
              <p className={styles.projectDescription}>{project.description}</p>
              <ul>{project.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
            </div>
            {project.diagram === "relational" && <RelationalDiagram />}
          </article>
        ))}
      </Section>}

      <Section id="tech-stack" title="Tech Stack">
        <div data-reveal><TechnologyCollection categories={profile.skills} /></div>
      </Section>

      <Section id="experience" title="Experience" layout={styles.experienceLayout}>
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

      <Section id="contact" title="Get in touch" layout={styles.contactLayout}>
        <ContactLinks />
        <div className={styles.signature} aria-hidden="true" data-ambient>
          <div className={styles.signatureMotion}>
            <div className={styles.markObject}>
              {Array.from({ length: 7 }, (_, index) => <span key={index} style={{ "--depth": index }} />)}
              <span className={styles.markFace} />
            </div>
          </div>
        </div>
        <footer className={styles.footer} data-ambient><span>{profile.name}</span><a href="#home">Back to top <span className="link-arrow" data-direction="up" aria-hidden="true" /></a></footer>
      </Section>
    </SectionReveals>
  </>;
}
