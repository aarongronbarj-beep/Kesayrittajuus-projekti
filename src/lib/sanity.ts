import { createClient, groq } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import type { PortableTextBlock } from "@portabletext/react";

export const isSanityConfigured = Boolean(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && process.env.NEXT_PUBLIC_SANITY_DATASET,
);

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "placeholder",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  useCdn: true,
  token: process.env.SANITY_API_READ_TOKEN,
});

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

export interface CourseMaterial {
  _key: string;
  title: string;
  description?: string;
  url: string;
}

export interface CourseTask {
  _key: string;
  title: string;
  instructions?: string;
}

export interface CourseModuleSummary {
  _id: string;
  title: string;
  slug: string;
  order: number;
  summary?: string;
  durationMinutes?: number;
  taskCount: number;
  hasVideo: boolean;
}

export interface CourseModule {
  _id: string;
  title: string;
  slug: string;
  order: number;
  summary?: string;
  durationMinutes?: number;
  videoUrl?: string;
  content?: PortableTextBlock[];
  materials?: CourseMaterial[];
  tasks?: CourseTask[];
}

export interface CourseInfo {
  title: string;
  tagline?: string;
  description?: string;
  certificateTitle?: string;
  certificateText?: string;
}

const moduleSummaryFields = groq`
  _id,
  title,
  "slug": slug.current,
  order,
  summary,
  durationMinutes,
  "taskCount": count(tasks),
  "hasVideo": defined(videoUrl)
`;

export async function getCourseInfo(): Promise<CourseInfo | null> {
  if (!isSanityConfigured) return null;
  return sanityClient.fetch(
    groq`*[_type == "courseInfo"][0]{ title, tagline, description, certificateTitle, certificateText }`,
    {},
    { next: { revalidate: 60 } },
  );
}

export async function getModules(): Promise<CourseModuleSummary[]> {
  if (!isSanityConfigured) return [];
  return sanityClient.fetch(
    groq`*[_type == "courseModule"] | order(order asc) { ${moduleSummaryFields} }`,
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
      durationMinutes,
      videoUrl,
      content,
      materials[]{ _key, title, description, "url": file.asset->url },
      tasks[]{ _key, title, instructions }
    }`,
    { slug },
    { next: { revalidate: 60 } },
  );
}
