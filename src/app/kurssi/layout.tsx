import Header from "@/components/Header";
import { createClient } from "@/lib/supabase/server";

export default async function CourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const firstName =
    (user?.user_metadata?.first_name as string | undefined) ?? null;

  return (
    <>
      <Header firstName={firstName} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-ink/5 bg-white py-6 text-center text-xs text-ink-muted">
        Kesäyrittäjyyskoulu · Kesäyrittäjät.fi
      </footer>
    </>
  );
}
