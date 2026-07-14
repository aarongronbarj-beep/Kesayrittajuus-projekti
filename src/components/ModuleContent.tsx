import Image from "next/image";
import { PortableText, type PortableTextComponents, type PortableTextBlock } from "@portabletext/react";
import { urlFor } from "@/lib/sanity";
import type { SanityImageSource } from "@sanity/image-url";

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-8 mb-3 text-xl font-bold text-ink first:mt-0">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-6 mb-2 text-lg font-semibold text-ink">{children}</h3>
    ),
    normal: ({ children }) => (
      <p className="mb-4 leading-relaxed text-ink-soft">{children}</p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-4 rounded-r-card border-l-4 border-accent bg-accent-soft p-4 text-ink-soft">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mb-4 list-disc space-y-1 pl-6 text-ink-soft">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="mb-4 list-decimal space-y-1 pl-6 text-ink-soft">{children}</ol>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    link: ({ children, value }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-brand underline underline-offset-2 hover:text-brand-dark"
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }: { value: SanityImageSource }) => (
      <div className="my-6 overflow-hidden rounded-card">
        <Image
          src={urlFor(value).width(1200).fit("max").url()}
          alt=""
          width={1200}
          height={675}
          className="h-auto w-full"
        />
      </div>
    ),
  },
};

export default function ModuleContent({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={components} />;
}
