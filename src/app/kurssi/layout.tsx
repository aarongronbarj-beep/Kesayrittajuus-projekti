import Header from "@/components/Header";
import { createNhostClient } from "@/lib/nhost/server";
import { firstNameFromSession } from "@/lib/nhost/progress";

export default async function CourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nhost = await createNhostClient();
  const firstName = firstNameFromSession(nhost.getUserSession());

  return (
    <>
      <Header firstName={firstName} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-ink/5 bg-white py-6 text-center text-xs text-ink-muted">
        Kesäyrittäjyysakatemia · Kesäyrittäjät.fi
      </footer>
    </>
  );
}
