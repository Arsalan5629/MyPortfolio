import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { publicAssetUrl } from '@/lib/asset-url';
import { staticPage } from '@/lib/seo';
import { ProfileJsonLd } from '@/components/seo/JsonLd';
import type { Project, Skill } from '@/types/portfolio';
import styles from './page.module.css';

export const metadata: Metadata = staticPage({
  title: 'Arsalan Abro — AI & Software Developer',
  description:
    'The portfolio of Arsalan Abro, a Computer Science student building practical AI, computer-vision, and backend applications.',
  path: '/',
});

function SectionHeading({
  number,
  eyebrow,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        <p className={styles.eyebrow}>{number} / {eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {description ? <p className={styles.sectionDescription}>{description}</p> : null}
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const preview = project.media.find((item) => item.type === 'image' || item.type === 'gif');
  const repository = project.links.find((link) => link.type === 'repository');
  const demo = project.links.find((link) => link.type === 'demo' || link.type === 'video');

  return (
    <article className={styles.projectCard} data-featured={project.featured}>
      <div
        className={styles.projectVisual}
        style={preview?.ratio ? { aspectRatio: String(preview.ratio) } : undefined}
      >
        {preview ? (
          <Image
            src={publicAssetUrl(preview.url)}
            alt={preview.alt || `${project.name} preview`}
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 560px"
            unoptimized
            className={styles.projectImage}
          />
        ) : (
          <div className={styles.projectPlaceholder}>
            <span className={styles.projectIndex}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.projectPlaceholderTitle}>{project.name}</span>
            <span className={styles.projectPlaceholderCategory}>{project.category}</span>
          </div>
        )}
        {project.featured ? <span className={styles.featuredLabel}>Selected work</span> : null}
      </div>

      <div className={styles.projectBody}>
        <div className={styles.projectMeta}>
          <span>Independent project</span>
          {project.category ? <span>{project.category}</span> : null}
        </div>
        <h3>{project.name}</h3>
        <p className={styles.projectSummary}>{project.summary}</p>
        <ul className={styles.techList} aria-label={`${project.name} technologies`}>
          {project.technologies.slice(0, 6).map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        <div className={styles.projectActions}>
          <Link className={styles.textLink} href={`/projects/${project.slug}`}>
            Project details <span aria-hidden="true">↗</span>
          </Link>
          {repository ? (
            <a className={styles.textLink} href={repository.url} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          ) : project.source?.type === 'private' ? (
            <span className={styles.privateLabel}>Private source</span>
          ) : null}
          {demo ? (
            <a className={styles.textLink} href={demo.url} target="_blank" rel="noreferrer">
              Demo <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const { bundle } = await getGraph();
  const { profile, projects, experience, education, skills, certifications, awards, languages } = bundle.data;
  const orderedProjects = [...projects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const technicalSkills = skills.filter((skill) => skill.category !== 'Professional Skills');
  const professionalSkills = skills.filter((skill) => skill.category === 'Professional Skills');
  const groupedSkills = technicalSkills.reduce<Record<string, Skill[]>>((groups, skill) => {
    const category = skill.category || 'Additional';
    (groups[category] ??= []).push(skill);
    return groups;
  }, {});
  const githubUrl = profile.links.find((link) => link.url.startsWith('https://github.com/'))?.url;
  const linkedinUrl = profile.links.find((link) => link.url.startsWith('https://www.linkedin.com/'))?.url;

  return (
    <div className={styles.page}>
      <ProfileJsonLd profile={profile} portfolio={bundle.data} />

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span className={styles.statusDot} /> Computer Science · Applied AI · Software</p>
          <h1 id="hero-title">{profile.name}<span>.</span></h1>
          <p className={styles.heroLead}>{profile.positioning}</p>
          <p className={styles.heroNote}>
            Independent software projects, practical engineering, and a commitment to continuous learning.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#projects">Explore my projects <span aria-hidden="true">↓</span></a>
            <a className={styles.secondaryButton} href={`mailto:${profile.email}`}>Get in touch</a>
          </div>
          <div className={styles.socialLinks}>
            {githubUrl ? <a href={githubUrl} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a> : null}
            {linkedinUrl ? <a href={linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a> : null}
            {profile.email ? <a href={`mailto:${profile.email}`}>Email <span aria-hidden="true">↗</span></a> : null}
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.portraitGlow} />
          <div className={styles.portraitFrame}>
            <Image
              src={publicAssetUrl(profile.avatar || '/avatar.jpeg')}
              alt={`${profile.name} GitHub profile avatar`}
              width={460}
              height={460}
              priority
              unoptimized
              className={styles.portrait}
            />
          </div>
          <div className={styles.focusCard}>
            <span className={styles.focusLabel}>Current focus</span>
            <strong>AI applications &amp; thoughtful software</strong>
            <span className={styles.focusAccent}>Python <i /> LLMs <i /> Computer vision</span>
          </div>
        </div>
      </section>

      <nav className={styles.anchorNav} aria-label="Portfolio sections">
        <a href="#about">About</a>
        <a href="#projects">Projects</a>
        <a href="#experience">Experience</a>
        <a href="#skills">Skills</a>
        <a href="#education">Education</a>
        <a href="#contact">Contact</a>
      </nav>

      <section className={styles.section} id="about">
        <SectionHeading number="01" eyebrow="About" title="Curious by nature. Practical by design." />
        <div className={styles.aboutGrid}>
          <p className={styles.aboutLead}>{profile.about}</p>
          <div className={styles.aboutAside}>
            <span className={styles.eyebrow}>Areas I explore</span>
            <div className={styles.focusTags}>
              {profile.briefing.domains.map((domain) => <span key={domain}>{domain}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} id="projects">
        <SectionHeading
          number="02"
          eyebrow="Selected work"
          title="Projects with a purpose."
          description="Individual projects across AI, computer vision, backend engineering, and software development."
        />
        <div className={styles.projectGrid}>
          {orderedProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
        </div>
      </section>

      <section className={styles.section} id="experience">
        <SectionHeading
          number="03"
          eyebrow="Experience"
          title="Professional experience."
          description="Dates, titles, and responsibilities are included only when verified."
        />
        <div className={styles.timeline}>
          {experience.map((item) => (
            <article className={styles.timelineItem} key={item.id}>
              <span className={styles.timelineMarker} aria-hidden="true" />
              <div className={styles.timelineMeta}>
                <span>{item.employmentType || 'Experience'}</span>
                <span>{item.period?.ongoing ? 'Current' : 'Completed'}</span>
              </div>
              <h3>{item.name}</h3>
              <p className={styles.timelineOrganisation}>{item.organisation}</p>
              <p>{item.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} id="skills">
        <SectionHeading
          number="04"
          eyebrow="Skills"
          title="Tools I use. Skills I practise."
          description="Skill groups are linked to project work and are presented without unsupported proficiency ratings."
        />
        <div className={styles.skillGroups}>
          {Object.entries(groupedSkills).map(([category, items]) => (
            <div className={styles.skillGroup} key={category}>
              <h3>{category}</h3>
              <div className={styles.skillGrid}>
                {items.map((skill) => (
                  <Link className={styles.skillCard} href={`/skills/${skill.slug}`} key={skill.id}>
                    <span>{skill.name}</span>
                    <span className={styles.skillDetail}>{skill.summary || 'Explore related projects and context.'}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.professionalSkills}>
          <h3>Professional skills</h3>
          <div className={styles.skillPills}>
            {professionalSkills.map((skill) => (
              <Link href={`/skills/${skill.slug}`} key={skill.id}>{skill.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} id="education">
        <SectionHeading number="05" eyebrow="Education" title="Learning with strong foundations." />
        <div className={styles.educationGrid}>
          {education.map((item) => (
            <article className={styles.educationCard} key={item.id}>
              <span className={styles.eyebrow}>{item.degree || 'Education'}</span>
              <h3>{item.name}</h3>
              <p>{item.institution}</p>
              {item.field ? <span className={styles.educationField}>{item.field}</span> : null}
              {item.location ? <span className={styles.educationField}>{item.location}</span> : null}
              {item.summary ? <p className={styles.educationSummary}>{item.summary}</p> : null}
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} id="credentials">
        <SectionHeading
          number="06"
          eyebrow="Certifications & achievements"
          title="Recognition and continued learning."
          description="Credential artwork is kept as issued. Recognition is described according to the certificate text."
        />
        <div className={styles.credentialGrid}>
          {certifications.map((item) => {
            const image = item.media.find((media) => media.type === 'image');
            return (
              <article className={styles.credentialCard} key={item.id}>
                {image ? (
                  <div className={styles.credentialVisual}>
                    <Image
                      src={publicAssetUrl(image.url)}
                      alt={image.alt || item.name}
                      fill
                      sizes="(max-width: 760px) 100vw, 420px"
                      unoptimized
                    />
                  </div>
                ) : null}
                <div className={styles.credentialBody}>
                  <span className={styles.eyebrow}>{item.issuer}</span>
                  <h3>{item.name}</h3>
                  {item.summary ? <p>{item.summary}</p> : null}
                  {item.verificationUrl ? (
                    <a className={styles.textLink} href={item.verificationUrl} target="_blank" rel="noreferrer">
                      Verify credential <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
          {awards.map((item) => {
            const image = item.media.find((media) => media.type === 'image');
            return (
              <article className={styles.credentialCard} key={item.id}>
                {image ? (
                  <div className={styles.credentialVisual}>
                    <Image
                      src={publicAssetUrl(image.url)}
                      alt={image.alt || item.name}
                      fill
                      sizes="(max-width: 760px) 100vw, 420px"
                      unoptimized
                    />
                  </div>
                ) : null}
                <div className={styles.credentialBody}>
                  <span className={styles.eyebrow}>{item.organisation || 'Recognition'}</span>
                  <h3>{item.name}</h3>
                  {item.summary ? <p>{item.summary}</p> : null}
                  {item.context ? <p>{item.context}</p> : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.section} id="problem-solving">
        <SectionHeading number="07" eyebrow="LeetCode & problem solving" title="Practice, one problem at a time." />
        <div className={styles.problemSolvingPanel}>
          <div>
            <span className={styles.eyebrow}>Verified repository language</span>
            <h3>C++</h3>
            <p>My public repository collects LeetCode solutions and practice with data structures and algorithms.</p>
          </div>
          <a className={styles.primaryButton} href="https://github.com/Arsalan5629/LeetCode" target="_blank" rel="noreferrer">
            View LeetCode solutions <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className={styles.section} id="languages">
        <SectionHeading number="08" eyebrow="Languages" title="Language details." />
        {languages.length ? (
          <div className={styles.skillPills}>
            {languages.map((language) => (
              <span className={styles.languagePill} key={language.id}>
                {language.name}{language.proficiency ? ` · ${language.proficiency}` : ''}
              </span>
            ))}
          </div>
        ) : (
          <p className={styles.emptyState}>
            Language names and proficiency levels will be added after I confirm the details I want to publish.
          </p>
        )}
      </section>

      <section className={`${styles.section} ${styles.resumeSection}`} id="resume">
        <SectionHeading
          number="09"
          eyebrow="Resume"
          title="A concise version of my experience."
          description="A downloadable resume will be added here when a current PDF is ready."
        />
        <button className={styles.secondaryButton} type="button" disabled aria-describedby="resume-note">
          Resume coming soon
        </button>
        <p className={styles.resumeNote} id="resume-note">No resume file is published yet.</p>
      </section>

      <section className={styles.contactSection} id="contact">
        <div>
          <p className={styles.eyebrow}>10 / Contact</p>
          <h2>Let&apos;s build something useful.</h2>
          <p>For project conversations and professional enquiries, reach me through email or connect on LinkedIn.</p>
        </div>
        <div className={styles.contactActions}>
          {profile.email ? <a className={styles.primaryButton} href={`mailto:${profile.email}`}>{profile.email} <span aria-hidden="true">↗</span></a> : null}
          {githubUrl ? <a className={styles.secondaryButton} href={githubUrl} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a> : null}
          {linkedinUrl ? <a className={styles.secondaryButton} href={linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a> : null}
        </div>
      </section>
    </div>
  );
}
