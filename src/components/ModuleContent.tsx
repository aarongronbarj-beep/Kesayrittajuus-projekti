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
  TableBlock,
  CtaBlock,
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
  task: {
    wrapper: "border-brand/30 bg-white ring-4 ring-brand-soft",
    badge: "bg-brand text-white",
    icon: "✍️",
  },
  example: {
    wrapper: "border-ink/10 bg-sand",
    badge: "bg-ink text-white",
    icon: "💬",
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

const FILE_TYPES: Record<string, { label: string; color: string }> = {
  xlsx: { label: "Excel", color: "bg-green-700" },
  xls: { label: "Excel", color: "bg-green-700" },
  docx: { label: "Word", color: "bg-blue-700" },
  doc: { label: "Word", color: "bg-blue-700" },
  pdf: { label: "PDF", color: "bg-red-700" },
  pptx: { label: "PowerPoint", color: "bg-orange-700" },
};

function formatSize(bytes?: number) {
  if (!bytes) return null;
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} kt`
    : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mt`;
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />
    </svg>
  );
}

function Download({ value }: { value: DownloadBlock }) {
  const ext = value.extension?.toLowerCase();
  const type = ext ? FILE_TYPES[ext] : undefined;

  if (!value.url) {
    return (
      <div className="my-6 flex items-center gap-4 rounded-card border-2 border-dashed border-ink/15 bg-sand p-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink/5 text-xl" aria-hidden>
          📄
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{value.title}</span>
          <span className="block text-xs text-ink-muted">Materiaali lisätään pian</span>
        </span>
      </div>
    );
  }

  const meta = [type?.label ?? ext?.toUpperCase(), formatSize(value.size)]
    .filter(Boolean)
    .join(" · ");

  return (
    <a
      href={`${value.url}?dl=`}
      download
      className="group my-6 flex flex-col gap-4 rounded-card border-2 border-brand/25 bg-brand-soft p-4 transition hover:border-brand hover:shadow-md sm:flex-row sm:items-center"
    >
      {/* Tiedostokuvake ja tyyppimerkki */}
      <span className="relative flex h-14 w-12 shrink-0 items-end justify-center self-start rounded-lg border-2 border-brand/30 bg-white pb-1.5 sm:self-center" aria-hidden>
        <DownloadIcon className="absolute top-2 h-5 w-5 text-brand" />
        {ext ? (
          <span className={`rounded px-1 text-[0.6rem] font-bold uppercase leading-4 text-white ${type?.color ?? "bg-ink-soft"}`}>
            {ext}
          </span>
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="mb-0.5 block text-xs font-bold uppercase tracking-wide text-brand">
          Ladattava materiaali
        </span>
        <span className="block font-bold text-ink">{value.title}</span>
        {value.description ? (
          <span className="block text-sm text-ink-soft">{value.description}</span>
        ) : null}
        {meta ? <span className="mt-1 block text-xs text-ink-muted">{meta}</span> : null}
      </span>

      <span className="inline-flex shrink-0 items-center justify-center gap-2 rounded-pill bg-brand px-5 py-2.5 text-sm font-bold text-white transition group-hover:bg-brand-dark">
        <DownloadIcon className="h-4 w-4" />
        Lataa
      </span>
    </a>
  );
}

function Table({ value }: { value: TableBlock }) {
  const rows = value.rows ?? [];
  if (rows.length === 0) return null;
  const header = value.hasHeader ? rows[0] : null;
  const body = rows.slice(header ? 1 : 0, value.hasFooter ? -1 : undefined);
  const footer = value.hasFooter ? rows[rows.length - 1] : null;
  const numeric = new Set(value.numericColumns ?? []);
  const align = (i: number) => (numeric.has(i) ? "text-right tabular-nums" : "text-left");

  return (
    <figure className="my-6">
      {value.title ? (
        <figcaption className="mb-2 text-sm font-bold text-ink">
          {value.title}
        </figcaption>
      ) : null}
      <div className="overflow-x-auto rounded-card border border-ink/10">
        <table className="w-full min-w-[22rem] border-collapse text-sm">
          {header ? (
            <thead className="bg-brand-soft text-ink">
              <tr>
                {header.cells.map((c, i) => (
                  <th key={i} scope="col" className={`px-4 py-2.5 font-semibold ${align(i)}`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody className="text-ink-soft">
            {body.map((r) => (
              <tr key={r._key} className="border-t border-ink/10">
                {r.cells.map((c, i) => (
                  <td key={i} className={`px-4 py-2.5 ${align(i)}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {footer ? (
            <tfoot className="border-t-2 border-brand/30 bg-sand font-bold text-ink">
              <tr>
                {footer.cells.map((c, i) => (
                  <td key={i} className={`px-4 py-2.5 ${align(i)}`}>
                    {c}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </figure>
  );
}

function Cta({ value }: { value: CtaBlock }) {
  return (
    <aside className="my-8 overflow-hidden rounded-card bg-brand p-6 text-white sm:p-8">
      <p className="text-xl font-extrabold sm:text-2xl">{value.title}</p>
      {value.body?.length ? (
        <div className="mt-3 space-y-3 text-white/90 [&_strong]:text-white [&_p]:mb-0 [&_ul]:mb-0 [&_ul]:text-white/90 [&_li]:marker:text-white">
          <PortableText value={value.body} components={ctaComponents} />
        </div>
      ) : null}
      <div className="mt-6">
        {value.url ? (
          <a
            href={value.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-pill bg-accent px-7 py-3 font-bold text-white transition hover:bg-accent-dark"
          >
            👉 {value.buttonLabel}
          </a>
        ) : (
          <span className="inline-block rounded-pill border-2 border-dashed border-white/50 px-7 py-3 font-bold text-white/80">
            👉 {value.buttonLabel} <span className="font-medium">(linkki lisätään pian)</span>
          </span>
        )}
      </div>
      {value.note ? (
        <p className="mt-4 text-xs font-medium text-white/80">{value.note}</p>
      ) : null}
    </aside>
  );
}

// CTA-laatikon sininen tausta vaatii vaalean tekstin, joten oma kevyt komponenttisetti.
const ctaComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="leading-relaxed">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="space-y-2">{children}</ul>,
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-relaxed">{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  },
};

const components: PortableTextComponents = {
  block: {
    // Pääotsikot jaksottavat tekstin: värillinen, isompi otsikko ja erotinviiva
    // edellisen osion jälkeen (ei sisällön alussa).
    h2: ({ children }) => (
      <h2 className="mt-12 mb-4 border-t border-ink/10 pt-10 text-2xl font-extrabold leading-tight text-brand first:mt-0 first:border-t-0 first:pt-0 sm:text-[1.7rem]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 mb-3 text-lg font-bold text-ink sm:text-xl">
        <span className="border-b-[3px] border-accent/40 pb-0.5">{children}</span>
      </h3>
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
    tableBlock: ({ value }: { value: TableBlock }) => <Table value={value} />,
    ctaBlock: ({ value }: { value: CtaBlock }) => <Cta value={value} />,
  },
};

export default function ModuleContent({
  value,
}: {
  value: ModuleContentBlock[];
}) {
  return <PortableText value={value} components={components} />;
}
