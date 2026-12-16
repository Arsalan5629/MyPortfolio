 
















import { z } from 'zod';

export const SCHEMA_VERSION = '1.0';

 

const slug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words separated by single hyphens');

 



const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const;
export const safeUrl = z
  .string()
  .min(1)
  .superRefine((value: string, ctx: z.RefinementCtx) => {
    if (value.startsWith('/')) return;  
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Not a valid URL. Use https://… or a path starting with /' });
      return;
    }
    if (!(SAFE_PROTOCOLS as readonly string[]).includes(parsed.protocol)) {
      ctx.addIssue({
        code: 'custom',
        message: `Protocol "${parsed.protocol}" is not allowed. Use ${SAFE_PROTOCOLS.join(', ')}`,
      });
    }
  });

 
export const isoish = z
  .string()
  .regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Expected YYYY, YYYY-MM or YYYY-MM-DD');

export const PeriodSchema = z.object({
  startDate: isoish.optional(),
  endDate: isoish.optional(),
  ongoing: z.boolean().default(false),
});

 

 
export const StatusSchema = z.enum([
  'live',
  'active',
  'in-progress',
  'prototype',
  'experimental',
  'in-development',
  'coming-soon',
  'archived',
  'private',
  'draft',
  'concept',
]);

 
export const ResearchStateSchema = z.enum([
  'idea',
  'hypothesis',
  'experiment',
  'testing',
  'observation',
  'finding',
  'validated',
  'unresolved',
  'archived',
]);

 
export const HorizonSchema = z.enum(['current', 'exploring', 'planned', 'long-term']);

export const SourceSchema = z.object({
  type: z.enum(['open-source', 'source-available', 'closed-source', 'private', 'prototype', 'experimental']),
  url: safeUrl.optional(),
  license: z.string().optional(),
  note: z.string().optional(),
});

export const VisibilitySchema = z.enum(['public', 'private', 'disabled', 'coming-soon']);

 

export const OverlayBoxSchema = z.object({
   
  left: z.number(),
   
  top: z.number(),
   
  width: z.number(),
   
  height: z.number(),
  label: z.string().optional(),
  color: z.string().optional(),
   
  imgWidth: z.number().optional(),
  imgHeight: z.number().optional(),
});

export const MediaSchema = z.object({
  type: z.enum(['image', 'video', 'gif', 'svg', 'iframe', 'embed', 'document', 'diagram']),
  url: safeUrl,
  title: z.string().optional(),
  caption: z.string().optional(),
  alt: z.string().optional(),
  poster: safeUrl.optional(),
   
  ratio: z.number().positive().optional(),
  visibility: VisibilitySchema.default('public'),
  order: z.number().int().optional(),
   
  box: OverlayBoxSchema.optional(),
  boxes: z.array(OverlayBoxSchema).optional(),
});

export const LinkSchema = z.object({
  label: z.string().min(1),
  url: safeUrl,
  type: z
    .enum(['demo', 'repository', 'documentation', 'article', 'video', 'download', 'verification', 'website', 'contact'])
    .default('website'),
  visibility: VisibilitySchema.default('public'),
});

export const EvidenceSchema = z.object({
  claim: z.string().min(1),
   
  supports: z.array(z.string()).default([]),
  links: z.array(LinkSchema).default([]),
  note: z.string().optional(),
});

export const TimelineEventSchema = z.object({
  date: isoish,
  label: z.string().min(1),
  detail: z.string().optional(),
});

 

 



export const EntitySchema = z.object({
  id: z.string().min(1),
  slug: slug,
  name: z.string().min(1),
   
  summary: z.string().optional(),
   
  description: z.string().optional(),
   
  body: z.string().optional(),
  status: StatusSchema.optional(),
  organisation: z.string().optional(),
  period: PeriodSchema.optional(),
  tags: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  links: z.array(LinkSchema).default([]),
  media: z.array(MediaSchema).default([]),
  evidence: z.array(EvidenceSchema).default([]),
  timeline: z.array(TimelineEventSchema).default([]),
  aliases: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  order: z.number().int().optional(),
   





  presentation: z.enum(['standard', 'immersive']).default('standard'),
   



  primaryAction: z.object({ label: z.string().min(1), url: safeUrl }).optional(),
   
  relatedSkills: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  relatedProjects: z.array(z.string()).default([]),
  relatedResearch: z.array(z.string()).default([]),
  relatedPublications: z.array(z.string()).default([]),
  relatedExperience: z.array(z.string()).default([]),
  relatedEducation: z.array(z.string()).default([]),
  relatedAwards: z.array(z.string()).default([]),
});

 

export const ProfileSchema = z.object({
  name: z.string().min(1),
   
  discipline: z.string().optional(),
   
  positioning: z.string().optional(),
  about: z.string().optional(),
  location: z.string().optional(),
  avatar: safeUrl.optional(),
   
  briefing: z
    .object({
      focus: z.string().optional(),
      domains: z.array(z.string()).default([]),
      yearsActive: z.number().int().positive().optional(),
      philosophy: z.string().optional(),
      specialisation: z.string().optional(),
      leadership: z.string().optional(),
      industries: z.array(z.string()).default([]),
    })
    .default({ domains: [], industries: [] }),
  links: z.array(LinkSchema).default([]),
  email: z.string().email().optional(),
});

 













export const AvailabilityStatusSchema = z.enum([
  'open-to-work',
  'looking-for-opportunities',
  'closed',
]);

export const AvailabilitySchema = z.object({
   




  status: AvailabilityStatusSchema.default('closed'),
   
  note: z.string().optional(),
   
  updatedAt: isoish.optional(),
});

export const ExperienceSchema = EntitySchema.extend({
  organisation: z.string().optional(),
  role: z.string().optional(),
  employmentType: z.string().optional(),
  location: z.string().optional(),
  impact: z.string().optional(),
  responsibilities: z.array(z.string()).default([]),
  systems: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  teamScope: z.string().optional(),
});

export const EducationSchema = EntitySchema.extend({
  institution: z.string().optional(),
  degree: z.string().optional(),
  field: z.string().optional(),
  specialisation: z.string().optional(),
  location: z.string().optional(),
  credentialId: z.string().optional(),
  verificationUrl: safeUrl.optional(),
  subjects: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
});

export const ArchitectureSchema = z.object({
  summary: z.string().optional(),
  diagram: MediaSchema.optional(),
  layers: z
    .array(
      z.object({
        name: z.string().min(1),
        detail: z.string().optional(),
        technologies: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  decisions: z
    .array(z.object({ title: z.string().min(1), rationale: z.string().optional(), tradeoff: z.string().optional() }))
    .default([]),
});

export const IntegrationSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  status: z.string().default('Active'),
  detail: z.string().min(1),
  url: safeUrl.optional(),
});

export const ProductSchema = EntitySchema.extend({
  tagline: z.string().optional(),
  category: z.string().optional(),
  source: SourceSchema.default({ type: 'closed-source' }),
  features: z
    .array(z.object({ name: z.string().min(1), detail: z.string().optional() }))
    .default([]),
  integrations: z.array(IntegrationSchema).default([]),
  architecture: ArchitectureSchema.optional(),
  metrics: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() })).default([]),
});

export const ProjectSchema = EntitySchema.extend({
  category: z.string().optional(),
  concept: z.string().optional(),
  problem: z.string().optional(),
  hypothesis: z.string().optional(),
  approach: z.string().optional(),
  implementation: z.string().optional(),
  results: z.string().optional(),
   
  failures: z.array(z.string()).default([]),
  lessons: z.array(z.string()).default([]),
  futureWork: z.array(z.string()).default([]),
  features: z.array(z.object({ name: z.string().min(1), detail: z.string().optional() })).default([]),
  source: SourceSchema.optional(),
  architecture: ArchitectureSchema.optional(),
});

export const FindingSchema = z.object({
  date: isoish,
  observation: z.string().min(1),
  evidence: z.string().optional(),
   
  confidence: z.enum(['low', 'moderate', 'high']).default('moderate'),
  revisionOf: z.string().optional(),
  supersededBy: z.string().optional(),
  id: z.string().optional(),
});

export const ResearchSchema = EntitySchema.extend({
  state: ResearchStateSchema.default('idea'),
  question: z.string().optional(),
  abstract: z.string().optional(),
  findings: z.array(FindingSchema).default([]),
  references: z
    .array(z.object({ citation: z.string().min(1), url: safeUrl.optional() }))
    .default([]),
  datasets: z.array(z.object({ name: z.string(), url: safeUrl.optional(), note: z.string().optional() })).default([]),
  lastUpdated: isoish.optional(),
  readingMinutes: z.number().int().positive().optional(),
});

export const PublicationSchema = EntitySchema.extend({
  authors: z.array(z.string()).default([]),
  venue: z.string().optional(),
  abstract: z.string().optional(),
  doi: z.string().optional(),
  citation: z.string().optional(),
  keywords: z.array(z.string()).default([]),
});

export const SkillSchema = EntitySchema.extend({
  category: z.string().optional(),
   
  depth: z.enum(['working', 'proficient', 'deep', 'specialist']).optional(),
  firstUsed: isoish.optional(),
  context: z.string().optional(),
  level: z.string().optional(),
  reading: z.string().optional(),
  writing: z.string().optional(),
  agentic: z.string().optional(),
  aiAssisted: z.string().optional(),
  independent: z.string().optional(),
  design: z.string().optional(),
  support: z.string().optional(),
  proficiency: z.string().optional(),
  handling: z.string().optional(),
});

export const StartupSchema = EntitySchema.extend({
  logo: safeUrl.optional(),
  vision: z.string().optional(),
  mission: z.string().optional(),
  problem: z.string().optional(),
   
  currentReality: z.array(z.string()).default([]),
   
  ambition: z.array(z.string()).default([]),
  principles: z.array(z.string()).default([]),
  roadmap: z
    .array(z.object({ horizon: HorizonSchema, label: z.string().min(1), detail: z.string().optional() }))
    .default([]),
}).partial({ slug: true });

export const AwardSchema = EntitySchema.extend({
  organisation: z.string().optional(),
  date: isoish.optional(),
  context: z.string().optional(),
  reason: z.string().optional(),
});

export const CertificationSchema = EntitySchema.extend({
  issuer: z.string().optional(),
  issued: isoish.optional(),
  expires: isoish.optional(),
  credentialId: z.string().optional(),
  verificationUrl: safeUrl.optional(),
});

export const LeadershipSchema = EntitySchema.extend({
  scope: z.string().optional(),
  organisation: z.string().optional(),
  teams: z.array(z.object({ name: z.string(), size: z.number().int().positive().optional(), focus: z.string().optional() })).default([]),
  ownership: z.array(z.string()).default([]),
  decisions: z.array(z.string()).default([]),
  mentoring: z.string().optional(),
});

export const VolunteeringSchema = EntitySchema.extend({
  organisation: z.string().optional(),
  role: z.string().optional(),
  activity: z.string().optional(),
  contribution: z.string().optional(),
  outcome: z.string().optional(),
});

export const LanguageSchema = EntitySchema.extend({
  proficiency: z.enum(['native', 'fluent', 'professional', 'conversational', 'elementary']).optional(),
  professionalContext: z.string().optional(),
  reading: z.string().optional(),
  writing: z.string().optional(),
});

export const FutureSchema = z.object({
  statement: z.string().optional(),
  directions: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        horizon: HorizonSchema,
        detail: z.string().optional(),
        relatedSkills: z.array(z.string()).default([]),
        relatedResearch: z.array(z.string()).default([]),
      }),
    )
    .default([]),
});

 

export const TaxonomySchema = z.object({
  families: z.record(z.array(z.string())).default({}),
  aliases: z.record(z.array(z.string())).default({}),
});

export const PortfolioSchema = z.object({
  schemaVersion: z.string().default(SCHEMA_VERSION),
   
  exampleContent: z.boolean().default(false),
  profile: ProfileSchema,
  availability: AvailabilitySchema.default({ status: 'closed' }),
  taxonomy: TaxonomySchema.optional(),
  experience: z.array(ExperienceSchema).default([]),
  education: z.array(EducationSchema).default([]),
  products: z.array(ProductSchema).default([]),
  projects: z.array(ProjectSchema).default([]),
  research: z.array(ResearchSchema).default([]),
  publications: z.array(PublicationSchema).default([]),
  skills: z.array(SkillSchema).default([]),
  startup: StartupSchema.optional(),
  awards: z.array(AwardSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
  leadership: z.array(LeadershipSchema).default([]),
  volunteering: z.array(VolunteeringSchema).default([]),
  languages: z.array(LanguageSchema).default([]),
  future: FutureSchema.optional(),
});
