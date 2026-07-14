import { NextResponse } from "next/server";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { getCourseInfo, getModules } from "@/lib/sanity";

export const runtime = "nodejs";

const BRAND = "#556bff";
const ACCENT = "#ff7034";
const INK = "#1a202c";
const INK_SOFT = "#4a5568";
const CREAM = "#fdfcf3";

const styles = StyleSheet.create({
  page: {
    backgroundColor: CREAM,
    padding: 32,
    fontFamily: "Helvetica",
  },
  frame: {
    flex: 1,
    borderWidth: 3,
    borderColor: BRAND,
    borderRadius: 12,
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    fontSize: 12,
    letterSpacing: 3,
    color: ACCENT,
    marginBottom: 10,
    textTransform: "uppercase",
    fontFamily: "Helvetica-Bold",
  },
  courseTitle: {
    fontSize: 34,
    color: INK,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
  },
  certText: {
    fontSize: 13,
    color: INK_SOFT,
    marginBottom: 28,
  },
  name: {
    fontSize: 26,
    color: BRAND,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
  },
  date: {
    fontSize: 12,
    color: INK_SOFT,
    marginBottom: 28,
  },
  modules: {
    fontSize: 10,
    color: INK_SOFT,
    textAlign: "center",
    marginBottom: 28,
    lineHeight: 1.6,
  },
  divider: {
    width: 120,
    height: 3,
    backgroundColor: ACCENT,
    borderRadius: 2,
    marginBottom: 20,
  },
  footer: {
    fontSize: 11,
    color: INK_SOFT,
    fontFamily: "Helvetica-Bold",
  },
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Ei kirjautunut" }, { status: 401 });
  }

  const [info, modules, { data: progress }] = await Promise.all([
    getCourseInfo(),
    getModules(),
    supabase
      .from("module_progress")
      .select("module_id, completed_at")
      .eq("user_id", user.id),
  ]);

  const done = new Map(
    (progress ?? []).map((p) => [p.module_id, p.completed_at as string]),
  );
  const allDone = modules.length > 0 && modules.every((m) => done.has(m._id));

  if (!allDone) {
    return NextResponse.json(
      { error: "Kurssi on vielä kesken" },
      { status: 403 },
    );
  }

  const firstName =
    (user.user_metadata?.first_name as string | undefined) ?? "Kurssilainen";

  // Valmistumispäivä = viimeisimmän moduulin suorituspäivä
  const completionDate = new Date(
    Math.max(...[...done.values()].map((d) => new Date(d).getTime())),
  );
  const dateText = completionDate.toLocaleDateString("fi-FI", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const buffer = await renderToBuffer(
    <Document
      title={`Todistus – ${info?.title ?? "Kesäyrittäjyyskoulu"}`}
      author="Kesäyrittäjät.fi"
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          <Text style={styles.badge}>
            {info?.certificateTitle ?? "Todistus"}
          </Text>
          <Text style={styles.courseTitle}>
            {info?.title ?? "Kesäyrittäjyyskoulu"}
          </Text>
          <Text style={styles.certText}>
            {info?.certificateText ??
              "Todistus maksuttoman Kesäyrittäjyyskurssin suorittamisesta"}
          </Text>

          <Text style={styles.name}>{firstName}</Text>
          <Text style={styles.date}>on suorittanut kurssin {dateText}</Text>

          <Text style={styles.modules}>
            Suoritetut moduulit:{" "}
            {modules.map((m) => m.title).join("  ·  ")}
          </Text>

          <View style={styles.divider} />
          <Text style={styles.footer}>Kesäyrittäjät.fi · Kesäyrittäjyyskoulu</Text>
        </View>
      </Page>
    </Document>,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="todistus-kesayrittajyyskoulu.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
