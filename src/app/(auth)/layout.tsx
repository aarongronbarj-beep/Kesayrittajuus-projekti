export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 bg-gradient-to-b from-sand to-cream">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">
          K
        </div>
        <h1 className="text-2xl font-extrabold text-ink">Kesäyrittäjyyskoulu</h1>
        <p className="text-sm font-medium text-ink-muted">
          Maksuton mini-kurssi kesäyrittäjyydestä · Kesäyrittäjät.fi
        </p>
      </div>
      {children}
    </main>
  );
}
