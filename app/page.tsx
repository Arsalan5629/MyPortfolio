import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { publicAssetUrl } from '@/lib/asset-url';
import { staticPage } from '@/lib/seo';
import { ProfileJsonLd } from '@/components/seo/JsonLd';
import type { Project } from '@/types/portfolio';
import styles from './page.module.css';

const selectedProjectSlugs = [
  'visiondetect-ai',
  'genai-chatbot',
  'fastapi-postgres',
  'dna-sequence-similarity',
];

const selectedSkillSlugs = [
  'python',
  'computer-vision',
  'yolo11',
  'generative-ai',
  'large-language-models',
  'langchain',
  'fastapi',
  'postgresql',
  'docker',
];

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
          <div
            className={styles.projectArtwork}
            data-category={project.category}
            role="img"
            aria-label={`Illustrative cover artwork for ${project.name}`}
          >
            <div className={styles.artworkWindow}>
              <div className={styles.artworkToolbar}>
                <span /><span /><span />
                <span className={styles.artworkCaption}>{project.category}</span>
              </div>
              {project.category === 'Computer Vision' ? (
                <div className={styles.visionArtwork}>
                  <span className={styles.visionObject} />
                  <span className={styles.visionBox}><i /><i /></span>
                  <span className={styles.artworkMetric}>object detected</span>
                </div>
              ) : project.category === 'Backend Development' ? (
                <div className={styles.backendArtwork}>
                  <span className={styles.backendEndpoint}>GET&nbsp; /api/health</span>
                  <span className={styles.backendResponse}>200&nbsp; OK</span>
                  <span className={styles.backendDatabase}><i /><i /><i /></span>
                </div>
              ) : (
                <div className={styles.algorithmArtwork}>
                  <span className={styles.sequence}>A C G T A C G</span>
                  <span className={styles.sequence}>A C G&nbsp; · &nbsp;A C G</span>
                  <span className={styles.algorithmMatch}>LCS match</span>
                </div>
              )}
            </div>
            <span className={styles.projectIndex}>{String(index + 1).padStart(2, '0')}</span>
          </div>
        )}
        {project.featured ? <span className={styles.featuredLabel}>Selected work</span> : null}
      </div>

      <div className={styles.projectBody}>
        <div className={styles.projectMeta}>
          {project.category ? <span>{project.category}</span> : <span>Project</span>}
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
  const { profile, projects, experience, education, skills } = bundle.data;
  const selectedProjects = selectedProjectSlugs.flatMap((slug) => {
    const project = projects.find((item) => item.slug === slug);
    return project ? [project] : [];
  });
  const selectedSkills = selectedSkillSlugs.flatMap((slug) => {
    const skill = skills.find((item) => item.slug === slug);
    return skill ? [skill] : [];
  });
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
            Building focused AI and software tools, one project at a time.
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
        <a href="#resume">Resume</a>
        <a href="#contact">Contact</a>
      </nav>

      <section className={styles.section} id="about">
        <SectionHeading number="01" eyebrow="About" title="Curious by nature. Practical by design." />
        <div className={styles.aboutGrid}>
          <p className={styles.aboutLead}>{profile.about}</p>
          <div className={styles.aboutAside}>
            <span className={styles.eyebrow}>Areas I explore</span>
            <div className={styles.focusTags}>
              {profile.briefing.domains.slice(0, 4).map((domain) => <span key={domain}>{domain}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} id="projects">
        <SectionHeading
          number="02"
          eyebrow="Selected work"
          title="Projects with a purpose."
          description="A focused selection across AI, computer vision, APIs, and algorithms."
        />
        <div className={styles.projectGrid}>
          {selectedProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
        </div>
        <Link className={styles.allProjectsLink} href="/projects">
          Browse all projects <span aria-hidden="true">↗</span>
        </Link>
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
          eyebrow="Technical toolkit"
          title="Tools I use. Skills I practise."
          description="A focused selection grounded in documented project work."
        />
        <div className={styles.toolkit}>
          <div>
            <h3>Tools &amp; technologies</h3>
            <div className={styles.skillPills}>
              {selectedSkills.filter((skill) => ['python', 'yolo11', 'langchain', 'fastapi', 'postgresql', 'docker'].includes(skill.slug)).map((skill) => (
                <Link href={`/skills/${skill.slug}`} key={skill.id}>{skill.name}</Link>
              ))}
            </div>
          </div>
          <div>
            <h3>Focus areas</h3>
            <div className={styles.skillPills}>
              {selectedSkills.filter((skill) => ['computer-vision', 'generative-ai', 'large-language-models'].includes(skill.slug)).map((skill) => (
                <Link href={`/skills/${skill.slug}`} key={skill.id}>{skill.name}</Link>
              ))}
            </div>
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

      <section className={`${styles.section} ${styles.resumeSection}`} id="resume">
        <SectionHeading
          number="06"
          eyebrow="Resume"
          title="My current resume."
          description="View the PDF in a new tab or download a copy."
        />
        <div className={styles.heroActions}>
          <a
            className={styles.primaryButton}
            href={publicAssetUrl('/resume.pdf')}
            target="_blank"
            rel="noreferrer"
            data-analytics-action="resume_view"
          >
            View resume <span aria-hidden="true">↗</span>
          </a>
          <a
            className={styles.secondaryButton}
            href={publicAssetUrl('/resume.pdf')}
            download="Arsalan_Ali_CV.pdf"
            data-analytics-action="resume"
          >
            Download resume <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <section className={styles.contactSection} id="contact">
        <div>
          <p className={styles.eyebrow}>07 / Contact</p>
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
