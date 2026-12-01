import { createClient, groq } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import type { PortableTextBlock } from "@portabletext/react";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

export const isSanityConfigured = Boolean(projectId && dataset);

export const sanityClient = createClient({
  projectId: projectId ?? "placeholder",
  dataset: dataset ?? "production",
  apiVersion: "2025-01-01",
  useCdn: true,
  token: process.env.SANITY_API_READ_TOKEN,
});

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

/* ---------- Sisältölohkot ---------- */

export interface VideoBlock {
  _type: "videoBlock";
  _key: string;
  title: string;
  url?: string;
  description?: string;
}

export interface ImageBlock {
  _type: "imageBlock";
  _key: string;
  image?: SanityImageSource;
  caption?: string;
  placeholderNote?: string;
}

export interface DownloadBlock {
  _type: "downloadBlock";
  _key: string;
  title: string;
  description?: string;
  url?: string;
  /** Tiedostopääte (xlsx, docx, pdf…) ja koko tavuina, ratkaistu kyselyssä. */
  extension?: string;
  size?: number;
}

export interface CalloutBlock {
  _type: "calloutBlock";
  _key: string;
  style?: "tip" | "good" | "info" | "task" | "example";
  title?: string;
  body?: PortableTextBlock[];
}

export interface TableRow {
  _key: string;
  cells: string[];
}

export interface TableBlock {
  _type: "tableBlock";
  _key: string;
  title?: string;
  /** Ensimmäinen rivi on otsikkorivi. */
  hasHeader?: boolean;
  /** Viimeinen rivi on yhteenvetorivi (lihavoitu). */
  hasFooter?: boolean;
  /** Sarakkeet, jotka tasataan oikealle (rahasummat). */
  numericColumns?: number[];
  rows?: TableRow[];
}

export interface CtaBlock {
  _type: "ctaBlock";
  _key: string;
  title: string;
  body?: PortableTextBlock[];
  buttonLabel: string;
  url?: string;
  note?: string;
}

export type ModuleContentBlock =
  | PortableTextBlock
  | VideoBlock
  | ImageBlock
  | DownloadBlock
  | CalloutBlock
  | TableBlock
  | CtaBlock;

/* ---------- Testi ---------- */

export interface QuizOption {
  _key: string;
  text: string;
  correct?: boolean;
}

export interface QuizQuestion {
  _key: string;
  question: string;
  options: QuizOption[];
}

export interface Quiz {
  intro?: string;
  questions?: QuizQuestion[];
  outro?: string;
}

/* ---------- Moduulit ---------- */

export interface CourseModuleSummary {
  _id: string;
  title: string;
  slug: string;
  order: number;
  summary?: string;
  durationMinutes?: number;
  questionCount: number;
  videoCount: number;
}

export interface CourseModule {
  _id: string;
  title: string;
  slug: string;
  order: number;
  summary?: string;
  intro?: string;
  durationMinutes?: number;
  content?: ModuleContentBlock[];
  quiz?: Quiz;
  /** Testin jälkeen näytettävä sisältö (esim. kurssin päätös ja jatkopolku). */
  outroContent?: ModuleContentBlock[];
}

export interface StudyMethod {
  _key: string;
  title: string;
  description?: string;
  /** Ratkaistu suoraan kyselyssä: SVG-ikoneita ei voi ajaa kuvamuunnosten läpi. */
  iconUrl?: string;
}

export interface CourseInfo {
  title: string;
  tagline?: string;
  description?: string;
  welcomeVideo?: { title?: string; url?: string };
  learningOutcomes?: string[];
  howToStudy?: StudyMethod[];
  certificateTitle?: string;
  certificateText?: string;
}

/* ---------- Kyselyt ---------- */

// Materiaalien tiedosto-URL ratkaistaan jo kyselyssä, jotta komponentit
// saavat valmiin latauslinkin (tai undefined, jos tiedostoa ei ole vielä).
const blockProjection = groq`{
    ...,
    _type == "downloadBlock" => {
      _type, _key, title, description,
      "url": file.asset->url,
      "extension": file.asset->extension,
      "size": file.asset->size
    }
  }`;
const contentProjection = groq`
  content[]${blockProjection},
  outroContent[]${blockProjection}
`;

export async function getCourseInfo(): Promise<CourseInfo | null> {
  if (!isSanityConfigured) return null;
  return sanityClient.fetch(
    groq`*[_type == "courseInfo"][0]{
      title, tagline, description,
      welcomeVideo, learningOutcomes,
      howToStudy[]{ _key, title, description, "iconUrl": icon.asset->url },
      certificateTitle, certificateText
    }`,
    {},
    { next: { revalidate: 60 } },
  );
}

export async function getModules(): Promise<CourseModuleSummary[]> {
  if (!isSanityConfigured) return [];
  return sanityClient.fetch(
    groq`*[_type == "courseModule"] | order(order asc) {
      _id,
      title,
      "slug": slug.current,
      order,
      summary,
      durationMinutes,
      "questionCount": count(quiz.questions),
      "videoCount": count(content[_type == "videoBlock"])
    }`,
    {},
    { next: { revalidate: 60 } },
  );
}

export async function getModuleBySlug(slug: string): Promise<CourseModule | null> {
  if (!isSanityConfigured) return null;
  return sanityClient.fetch(
    groq`*[_type == "courseModule" && slug.current == $slug][0]{
      _id,
      title,
      "slug": slug.current,
      order,
      summary,
      intro,
      durationMinutes,
      ${contentProjection},
      quiz
    }`,
    { slug },
    { next: { revalidate: 60 } },
  );
}
