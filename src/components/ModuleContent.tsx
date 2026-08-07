import Image from "next/image";
import {
  PortableText,
  type PortableTextComponents,
} from "@portabletext/react";
import { urlFor } from "@/lib/sanity";
import type {
  ModuleContentBlock,
  VideoBlock,
  ImageBlock,
  DownloadBlock,
  CalloutBlock,
} from "@/lib/sanity";
import VideoEmbed from "./VideoEmbed";
import Placeholder from "./Placeholder";

const CALLOUT_STYLES = {
  tip: {
    wrapper: "border-brand/20 bg-brand-soft",
    badge: "bg-brand text-white",
    icon: "💡",
  },
  good: {
    wrapper: "border-green-600/20 bg-mint",
    badge: "bg-green-700 text-white",
    icon: "💚",
  },
  info: {
    wrapper: "border-accent/25 bg-accent-soft",
    badge: "bg-accent text-white",
    icon: "ℹ️",
  },
} as const;

function Callout({ value }: { value: CalloutBlock }) {
  const style = CALLOUT_STYLES[value.style ?? "tip"];
  return (
    <aside className={`my-6 rounded-card border p-5 ${style.wrapper}`}>
      {value.title ? (
        <p className="mb-2 flex items-center gap-2 font-bold text-ink">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${style.badge}`}
            aria-hidden
          >
            {style.icon}
          </span>
          {value.title}
        </p>
      ) : null}
      {value.body?.length ? (
        <div className="[&>p:last-child]:mb-0">
          <PortableText value={value.body} components={components} />
        </div>
      ) : null}
    </aside>
  );
}

function Video({ value }: { value: VideoBlock }) {
  return (
    <figure className="my-6">
      <p className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
        <span aria-hidden>🎥</span>
        {value.title}
      </p>
      {value.url ? (
        <VideoEmbed url={value.url} title={value.title} />
      ) : (
        <Placeholder
          icon="🎬"
          label="Video tulossa"
          note={value.description ?? value.title}
        />
      )}
      {value.url && value.description ? (
        <figcaption className="mt-2 text-xs text-ink-muted">
          {value.description}
        </figcaption>
      ) : null}
    </figure>
  );
}

function ContentImage({ value }: { value: ImageBlock }) {
  return (
    <figure className="my-6">
      {value.image ? (
        <div className="overflow-hidden rounded-card">
          <Image
            src={urlFor(value.image).width(1200).fit("max").url()}
            alt={value.caption ?? ""}
            width={1200}
            height={675}
            className="h-auto w-full"
          />
        </div>
      ) : (
        <Placeholder
          icon="🖼"
          label="Kuva tulossa"
          note={value.placeholderNote ?? value.caption}
          aspect="wide"
        />
      )}
      {value.caption ? (
        <figcaption className="mt-2 text-center text-xs text-ink-muted">
          {value.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Download({ value }: { value: DownloadBlock }) {
  const hasFile = Boolean(value.url);

  const inner = (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ${
          hasFile ? "bg-brand-soft text-brand" : "bg-ink/5 text-ink-muted"
        }`}
        aria-hidden
      >
        {hasFile ? "⬇" : "📄"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{value.title}</span>
        <span className="block text-xs text-ink-muted">
          {hasFile
            ? (value.description ?? "Lataa tiedosto")
            : "Materiaali lisätään pian"}
        </span>
      </span>
    </>
  );

  if (!hasFile) {
    return (
      <div className="my-4 flex items-center gap-3 rounded-card border-2 border-dashed border-ink/15 bg-sand p-4">
        {inner}
      </div>
    );
  }

  return (
    <a
      href={`${value.url}?dl=`}
      className="my-4 flex items-center gap-3 rounded-card border border-ink/10 bg-white p-4 transition hover:border-brand hover:shadow-sm"
    >
      {inner}
    </a>
  );
}

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-10 mb-3 text-xl font-bold text-ink first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-7 mb-2 text-lg font-semibold text-ink">{children}</h3>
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
      <ul className="mb-4 list-disc space-y-1.5 pl-6 text-ink-soft marker:text-brand">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="mb-4 list-decimal space-y-1.5 pl-6 text-ink-soft marker:font-semibold marker:text-brand">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-ink">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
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
    videoBlock: ({ value }: { value: VideoBlock }) => <Video value={value} />,
    imageBlock: ({ value }: { value: ImageBlock }) => (
      <ContentImage value={value} />
    ),
    downloadBlock: ({ value }: { value: DownloadBlock }) => (
      <Download value={value} />
    ),
    calloutBlock: ({ value }: { value: CalloutBlock }) => (
      <Callout value={value} />
    ),
  },
};

export default function ModuleContent({
  value,
}: {
  value: ModuleContentBlock[];
}) {
  return <PortableText value={value} components={components} />;
}
