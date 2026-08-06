import { redirect } from "next/navigation";
import { createNhostClient } from "@/lib/nhost/server";

export default async function Home() {
  const nhost = await createNhostClient();
  const session = nhost.getUserSession();

  redirect(session ? "/kurssi" : "/kirjaudu");
}
