/**
 * Paikanvaraaja puuttuvalle medialle (video/kuva). Näytetään sisällöntuottajalle
 * ja käyttäjälle selkeänä "tähän tulee..." -alueena, ei rikkinäisenä elementtinä.
 */
export default function Placeholder({
  icon,
  label,
  note,
  aspect = "video",
}: {
  icon: string;
  label: string;
  note?: string;
  aspect?: "video" | "wide";
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-ink/15 bg-sand px-6 text-center ${
        aspect === "video" ? "aspect-video" : "min-h-44 py-10"
      }`}
    >
      <span className="text-3xl opacity-60" aria-hidden>
        {icon}
      </span>
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
      {note ? <p className="max-w-sm text-xs text-ink-muted">{note}</p> : null}
    </div>
  );
}
