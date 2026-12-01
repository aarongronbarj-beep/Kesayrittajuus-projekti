import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 bg-gradient-to-b from-sand to-cream">
      <div className="mb-8 text-center">
        <Image
          src="/kesayrittajat-logo.png"
          alt="Kesäyrittäjät"
          width={302}
          height={176}
          priority
          className="mx-auto mb-4 h-24 w-auto"
        />
        <h1 className="text-2xl font-extrabold text-ink">Kesäyrittäjyysakatemia</h1>
        <p className="text-sm font-medium text-ink-muted">
          Maksuton verkkokoulutus 13–29-vuotiaille · Kesäyrittäjät.fi
        </p>
      </div>
      {children}
    </main>
  );
}
