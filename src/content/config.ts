import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

// Markdown collections: the `body` lives in the file body, everything else
// in YAML frontmatter. Pure-data collections use YAML via the file() loader.

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    number: z.string(),
    title: z.string(),
    italic: z.string(),
    year: z.string(),
    status: z.string(),
    role: z.string().optional(),
    type: z.string().optional(),
    stack: z.array(z.string()).nonempty(),
    link: z.string().url().optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    dateStart: z.string(),
    dateEnd: z.string(),
  }),
});

const education = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/education' }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    dateStart: z.string(),
    dateEnd: z.string(),
  }),
});

const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({
    items: z.array(z.string()).nonempty(),
  }),
});

const certifications = defineCollection({
  loader: file('src/content/certifications.yaml'),
  schema: z.object({
    name: z.string(),
    status: z.enum(['wip']).optional(),
  }),
});

const languages = defineCollection({
  loader: file('src/content/languages.yaml'),
  schema: z.object({
    name: z.string(),
    level: z.string(),
  }),
});

export const collections = { projects, experience, education, skills, certifications, languages };
