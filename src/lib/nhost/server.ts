import { createServerClient, type NhostClient } from "@nhost/nhost-js";
import { DEFAULT_SESSION_KEY, type StoredSession } from "@nhost/nhost-js/session";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

const region = () => process.env.NHOST_REGION || "local";
const subdomain = () => process.env.NHOST_SUBDOMAIN || "local";

/**
 * Nhost-asiakas Server Componenteille, Server Actioneille ja Route Handlereille.
 * Sessio luetaan/kirjoitetaan evästeestä (next/headers). Kirjoitus on try/catchin
 * sisällä, koska Server Component ei voi muokata evästeitä – proxy huolehtii
 * session päivittämisestä siinä tapauksessa.
 */
export async function createNhostClient(): Promise<NhostClient> {
  const cookieStore = await cookies();

  return createServerClient({
    region: region(),
    subdomain: subdomain(),
    storage: {
      get: (): StoredSession | null => {
        const raw = cookieStore.get(DEFAULT_SESSION_KEY)?.value;
        if (!raw) return null;
        return JSON.parse(raw) as StoredSession;
      },
      set: (value: StoredSession) => {
        try {
          cookieStore.set(DEFAULT_SESSION_KEY, JSON.stringify(value), {
            path: "/",
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 30,
          });
        } catch {
          // Kutsuttu Server Componentista – proxy päivittää session.
        }
      },
      remove: () => {
        try {
          cookieStore.delete(DEFAULT_SESSION_KEY);
        } catch {
          // Kutsuttu Server Componentista – proxy päivittää session.
        }
      },
    },
  });
}

/**
 * Nhost-asiakas proxya (middleware) varten. Sessio luetaan pyynnön evästeistä ja
 * mahdolliset päivitykset kirjoitetaan sekä pyyntöön (jotta downstream näkee
 * tuoreen arvon) että vastaukseen (jotta selain saa Set-Cookie-otsakkeen).
 */
export function createNhostProxyClient(
  request: NextRequest,
  response: NextResponse,
): NhostClient {
  return createServerClient({
    region: region(),
    subdomain: subdomain(),
    storage: {
      get: (): StoredSession | null => {
        const raw = request.cookies.get(DEFAULT_SESSION_KEY)?.value;
        if (!raw) return null;
        return JSON.parse(raw) as StoredSession;
      },
      set: (value: StoredSession) => {
        const serialized = JSON.stringify(value);
        request.cookies.set(DEFAULT_SESSION_KEY, serialized);
        response.cookies.set({
          name: DEFAULT_SESSION_KEY,
          value: serialized,
          path: "/",
          httpOnly: false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 30,
        });
      },
      remove: () => {
        request.cookies.delete(DEFAULT_SESSION_KEY);
        response.cookies.delete(DEFAULT_SESSION_KEY);
      },
    },
  });
}
