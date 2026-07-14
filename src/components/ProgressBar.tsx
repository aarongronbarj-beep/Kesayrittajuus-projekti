export default function ProgressBar({
  percent,
  className = "",
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className={className}>
      <div
        className="h-3 w-full overflow-hidden rounded-pill bg-ink/10"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Kurssin edistyminen"
      >
        <div
          className="h-full rounded-pill bg-gradient-to-r from-brand to-accent transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
