import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  Document,
  Image,
  Link,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { createNhostClient } from "@/lib/nhost/server";
import { firstNameFromSession, getProgress } from "@/lib/nhost/progress";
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
  logo: {
    width: 130,
    height: 76,
    marginBottom: 18,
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
  footerLink: {
    color: BRAND,
    textDecoration: "underline",
  },
});

export async function GET() {
  const nhost = await createNhostClient();
  const session = nhost.getUserSession();

  if (!session) {
    return NextResponse.json({ error: "Ei kirjautunut" }, { status: 401 });
  }

  const [info, modules, progress] = await Promise.all([
    getCourseInfo(),
    getModules(),
    getProgress(nhost),
  ]);

  const done = new Map(
    progress.map((p) => [p.module_id, p.completed_at]),
  );
  const allDone = modules.length > 0 && modules.every((m) => done.has(m._id));

  if (!allDone) {
    return NextResponse.json(
      { error: "Kurssi on vielä kesken" },
      { status: 403 },
    );
  }

  const firstName = firstNameFromSession(session) ?? "Kurssilainen";

  // Valmistumispäivä = viimeisimmän moduulin suorituspäivä
  const completionDate = new Date(
    Math.max(...[...done.values()].map((d) => new Date(d).getTime())),
  );
  const dateText = completionDate.toLocaleDateString("fi-FI", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Logo puuttuessaan ei estä todistuksen lataamista.
  const logo = await readFile(
    path.join(process.cwd(), "public", "kesayrittajat-logo.png"),
  ).catch(() => null);

  const buffer = await renderToBuffer(
    <Document
      title={`Todistus – ${info?.title ?? "Kesäyrittäjyysakatemia"}`}
      author="Kesäyrittäjät.fi"
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          {logo ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image ei tue alt-tekstiä
            <Image src={logo} style={styles.logo} />
          ) : null}
          <Text style={styles.badge}>
            {info?.certificateTitle ?? "Todistus"}
          </Text>
          <Text style={styles.courseTitle}>
            {info?.title ?? "Kesäyrittäjyysakatemia"}
          </Text>
          <Text style={styles.certText}>
            {info?.certificateText ??
              "Todistus maksuttoman Kesäyrittäjyysakatemian suorittamisesta"}
          </Text>

          <Text style={styles.name}>{firstName}</Text>
          <Text style={styles.date}>on suorittanut kurssin {dateText}</Text>

          <Text style={styles.modules}>
            Suoritetut moduulit:{" "}
            {modules.map((m) => m.title).join("  ·  ")}
          </Text>

          <View style={styles.divider} />
          <Text style={styles.footer}>
            <Link src="https://www.kesayrittajat.fi" style={styles.footerLink}>
              Kesäyrittäjät.fi
            </Link>
            {" · Kesäyrittäjyysakatemia"}
          </Text>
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
