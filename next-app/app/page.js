import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Navigasi from "./components/Navigasi";
import HeroPortrait from "./components/HeroPortrait";
import CertificateGallery from "./components/CertificateGallery";
import { profile, navigation } from "./data/profile";
import { certificates } from "./data/certificates";
import { siteUrl } from "./data/site";
import styles from "./page.module.css";

function Section({ id, title, children }) {
  return <section id={id} className={styles.section} tabIndex={-1} aria-labelledby={id + "-title"}>
    <div className={styles.container}>
      <h2 className={styles.heading} id={id + "-title"}>{title}</h2>
      {children}
    </div>
  </section>;
}

export default function Home() {
  const project = profile.currentProject;
  const hasCv = existsSync(join(process.cwd(), "public", "cv.pdf"));
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name,
    affiliation: { "@type": "CollegeOrUniversity", name: profile.education[0].institution },
    sameAs: profile.contacts.filter(({ url }) => url.startsWith("https:")).map(({ url }) => url),
    ...(siteUrl && { url: siteUrl.href }),
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    <div id="portfolio-intro" className={styles.intro} aria-hidden="true" suppressHydrationWarning>
      <Image src="/icon.png" width={104} height={104} alt="" unoptimized preload />
    </div>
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
      <section id="home" tabIndex={-1} className={styles.hero} aria-labelledby="nama">
        <HeroPortrait />
        <div className={styles.heroCopy}>
          <h1 id="nama">{profile.name}</h1>
          <p className={styles.academic}>{profile.academic}</p>
          <p className={styles.focus}>{profile.focus}</p>
          <a className={styles.cta} href="#kontak">Contact me <span className="link-arrow" data-direction="down" aria-hidden="true" /></a>
        </div>
      </section>

      <Section id="tentang" title="About me">
        <div className={styles.aboutGrid}>
          <div className={styles.introduction}>
            {profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className={styles.aboutPortrait}>
            <Image src="/portrait/potret-hutan.webp" alt="Izar standing with his arms folded on a forest trail."
              fill sizes="(max-width: 640px) 90vw, (max-width: 1100px) 35vw, 370px" />
          </div>
          <div className={styles.education}>
            <h3>Education</h3>
            {profile.education.map((e) => <div key={e.institution}>
              <h4>{e.institution}</h4>
              {e.program && <p>{e.program}</p>}
              <p>{e.period}</p>
              {e.gpa && <p>GPA {e.gpa}</p>}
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
          <div className={styles.roles}>{org.roles.map((role) => <div className={styles.role} key={role.title}>
            <h4>{role.title}</h4>
            <span className={styles.period}>{role.period}</span>
            <p>{role.contribution}</p>
          </div>)}</div>
        </article>)}</div>
      </Section>

      <Section id="sertifikat" title="Certificates"><CertificateGallery certificates={certificates} /></Section>

      <Section id="kontak" title="Contact">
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
    </main>
  </>;
}
