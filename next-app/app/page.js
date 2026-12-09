import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import ContentEntrance from "./components/ContentEntrance";
import CertificateGallery from "./components/CertificateGallery";
import Navigasi from "./components/Navigasi";
import HeroPortrait from "./components/HeroPortrait";
import { certificates } from "./data/certificates";
import { portraits } from "./data/photos";
import { profile } from "./data/profile";
import { siteUrl } from "./data/site";
import styles from "./page.module.css";

const navigation = [
  { id: "home", label: "Home" },
  { id: "tentang", label: "About" },
  { id: "kemampuan", label: "Skills" },
  { id: "pengalaman", label: "Experience" },
  { id: "sertifikat", label: "Certifications" },
  { id: "personal", label: "Outside class" },
  { id: "kontak", label: "Contact" },
];

const month = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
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
      {end ? <time dateTime={end}>{monthAndYear.format(new Date(end))}</time> : "Present"}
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
            {secondary && <span className="link-arrow" data-direction="external" aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function SectionHeading({ id, children }) {
  return (
    <h2
      id={id}
      className={styles.sectionTitle}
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
  const [first, middle, third, ...last] = profile.name.split(" ");
  const project = profile.currentProject;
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
      <a className="skip-link" href="#home">Skip to content</a>
      <Navigasi items={navigation} wordmark={profile.nickname} />

      <main id="portfolio-main">
        <ContentEntrance />
        <section id="home" aria-labelledby="home-title" tabIndex={-1} className={styles.hero}>
          <div className={styles.heroBackdrop} aria-hidden="true">
            {profile.nickname}
          </div>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <div className={styles.heroCopy}>
              <h1 id="home-title">
                <span>{first}</span>{" "}<span>{middle} {third}</span>{" "}<span>{last.join(" ")}</span>
              </h1>
              <p className={styles.heroEducation}>{program} student at ITB</p>
              <div className={styles.heroActions}>
                <a className={styles.primaryAction} href="#kontak">
                  Get in touch <span className="link-arrow" data-direction="down" aria-hidden="true" />
                </a>
                <SocialLinks contacts={profile.contacts.filter(({ label }) => label !== "Instagram")} label="Professional profiles" />
              </div>
            </div>
            <HeroPortrait />
          </div>
        </section>

        <div className={styles.container}>
          <section id="tentang" aria-labelledby="about-title" tabIndex={-1} className={styles.section}>
            <div className={styles.aboutGrid}>
              <div className={styles.aboutCopy}>
                <SectionHeading id="about-title">About me</SectionHeading>
                <div className={styles.aboutIntro}>
                  <div className={styles.aboutPhoto} data-motion-entrance>
                    <Image src={portraits.woodland.src} alt={portraits.woodland.alt} fill sizes="(max-width: 640px) 84px, 112px" />
                  </div>
                  <p>{profile.about}</p>
                </div>
                <section className={styles.currentProject} aria-labelledby="project-label" data-motion-entrance>
                  <h3 id="project-label">Currently building</h3>
                  <div className={styles.projectHeading}>
                    <h4>{project.name}</h4>
                    <p className={styles.projectStatus}>{project.status}</p>
                  </div>
                  <p className={styles.projectRole}>{project.role}</p>
                  <p className={styles.projectDescription}>{project.description}</p>
                </section>
              </div>
              <div className={styles.educationPanel}>
                <h3 id="education" tabIndex={-1} className={styles.detailHeading}>Education</h3>
                <ul className={styles.educationList} role="list">
                  {profile.education.map(({ institution, program, from, to, estimatedGraduation, gpa }) => (
                    <li key={institution} className={styles.educationRow}>
                      <div>
                        <h4>{institution}</h4>
                        {program && <p>{program}</p>}
                      </div>
                      <div className={styles.educationMeta}>
                        <p>
                          {estimatedGraduation ? (
                            <>
                              Started <time dateTime={from}>{from}</time>
                              <span>Expected graduation <time dateTime={to}>{to}</time></span>
                            </>
                          ) : (
                            <><time dateTime={from}>{from}</time>{"–"}<time dateTime={to}>{to}</time></>
                          )}
                        </p>
                        {gpa && <p className={styles.gpa}>GPA {gpa}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="kemampuan" aria-labelledby="skills-title" tabIndex={-1} className={`${styles.section} ${styles.editorialSection}`}>
            <SectionHeading id="skills-title">Skills</SectionHeading>
            <div>
              <div className={styles.skillGroups}>
                {profile.skills.map(({ label, tools }) => (
                  <div className={styles.skillGroup} key={label}>
                    <h3>{label}</h3>
                    <ul className={styles.technologyList} role="list">
                      {tools.map(({ name, icon }) => (
                        <li key={icon}>
                          <div className={styles.technologyIcon}>
                            <Image src={`/technology/${icon}.svg`} alt="" width={24} height={24} data-icon={icon} unoptimized />
                          </div>
                          <span>{name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className={styles.languages}><strong>Languages</strong> Indonesian ({profile.languages.Indonesian}) and English ({profile.languages.English})</p>
            </div>
          </section>

          <section id="pengalaman" aria-labelledby="experience-title" tabIndex={-1} className={`${styles.section} ${styles.editorialSection}`}>
            <SectionHeading id="experience-title">Experience</SectionHeading>
            <ol className={styles.timeline} role="list">
              {profile.experience.map(({ organization, division, description, roles }) => (
                <li key={organization} className={styles.experienceEntry}>
                  <div className={styles.organization}>
                    <h3>{organization}</h3>
                    {division && <p>{division}</p>}
                    {description && <p>{description}</p>}
                  </div>
                  <div>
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
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="sertifikat" aria-labelledby="certificates-title" tabIndex={-1} className={styles.section}>
            <CertificateGallery certificates={certificates}>
              <SectionHeading id="certificates-title">Certifications</SectionHeading>
            </CertificateGallery>
          </section>

          <section id="personal" aria-labelledby="personal-title" tabIndex={-1} className={`${styles.section} ${styles.editorialSection} ${styles.compactSection}`}>
            <SectionHeading id="personal-title">Outside class</SectionHeading>
            <div>
              <p className={styles.personalSummary}>I spend my free time hiking and listening to music.</p>
              <Link href="/tentang-saya" className={styles.textLink}>
                See photos and interests <span className="link-arrow" aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section id="kontak" aria-labelledby="contact-title" tabIndex={-1} className={`${styles.section} ${styles.editorialSection} ${styles.compactSection} ${styles.contact}`}>
            <SectionHeading id="contact-title">Contact</SectionHeading>
            <SocialLinks contacts={profile.contacts} label="Contact and social profiles" secondary />
          </section>
        </div>
      </main>

      <footer className={`${styles.container} ${styles.footer}`}>
        <p>{profile.name} · {profile.portfolioYear}</p>
        <a className={styles.textLink} href="#home">Back to top <span className="link-arrow" data-direction="up" aria-hidden="true" /></a>
      </footer>
    </>
  );
}
