import { NextResponse, type NextRequest } from "next/server";
import { createNhostProxyClient } from "./lib/nhost/server";
import { isNhostConfigured } from "./lib/nhost/config";

const PROTECTED_PREFIXES = ["/kurssi", "/valmis", "/api/todistus"];
const AUTH_PAGES = ["/kirjaudu", "/rekisteroidy"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Nhostia ei ole vielä konfiguroitu -> ohjaa asennussivulle
  if (!isNhostConfigured()) {
    if (pathname !== "/setup") {
      return NextResponse.redirect(new URL("/setup", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/setup") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const response = NextResponse.next({ request });

  const nhost = createNhostProxyClient(request, response);

  // Päivitä sessio (uusi access token) jos se on vanhenemassa. Kirjoittaa
  // tuoreet evästeet vastaukseen storage-adapterin kautta.
  let session = nhost.getUserSession();
  if (session) {
    try {
      session = await nhost.refreshSession(60);
    } catch {
      session = null;
    }
  }

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));

  if (!session && isProtected) {
    const url = new URL("/kirjaudu", request.url);
    url.searchParams.set("seuraava", pathname);
    return NextResponse.redirect(url);
  }

  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/kurssi", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
