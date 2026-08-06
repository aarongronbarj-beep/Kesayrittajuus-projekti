import type { NhostClient } from "@nhost/nhost-js";
import type { StoredSession } from "@nhost/nhost-js/session";

export interface ProgressRow {
  module_id: string;
  completed_at: string;
}

/**
 * Hakee kirjautuneen käyttäjän suoritetut moduulit. Hasuran select-oikeus
 * rajaa rivit automaattisesti omiin (X-Hasura-User-Id), joten where-ehtoa ei
 * tarvita.
 */
export async function getProgress(nhost: NhostClient): Promise<ProgressRow[]> {
  const { body } = await nhost.graphql.request<{
    module_progress: ProgressRow[];
  }>({
    query: `query Progress {
      module_progress {
        module_id
        completed_at
      }
    }`,
  });
  if (body.errors?.length) {
    throw new Error(body.errors.map((e) => e.message).join(", "));
  }
  return body.data?.module_progress ?? [];
}

/** Palauttaa suoritettujen moduulien id:t Setinä. */
export async function getCompletedModuleIds(
  nhost: NhostClient,
): Promise<Set<string>> {
  const rows = await getProgress(nhost);
  return new Set(rows.map((r) => r.module_id));
}

/**
 * Merkitsee moduulin suoritetuksi. user_id asetetaan Hasuran insert-presetillä
 * (X-Hasura-User-Id), joten sitä ei lähetetä. on_conflict do-nothing tekee
 * tästä idempotentin (vastaa aiempaa upsert + ignoreDuplicates).
 */
export async function markComplete(
  nhost: NhostClient,
  moduleId: string,
): Promise<void> {
  const { body } = await nhost.graphql.request<
    { insert_module_progress_one: { module_id: string } | null },
    { moduleId: string }
  >({
    query: `mutation Mark($moduleId: String!) {
      insert_module_progress_one(
        object: { module_id: $moduleId }
        on_conflict: { constraint: module_progress_pkey, update_columns: [] }
      ) {
        module_id
      }
    }`,
    variables: { moduleId },
  });
  if (body.errors?.length) {
    throw new Error(body.errors.map((e) => e.message).join(", "));
  }
}

/** Poistaa moduulin suoritusmerkinnän. Delete-oikeus rajaa poiston omiin riveihin. */
export async function unmarkComplete(
  nhost: NhostClient,
  moduleId: string,
): Promise<void> {
  const { body } = await nhost.graphql.request<
    { delete_module_progress: { affected_rows: number } },
    { moduleId: string }
  >({
    query: `mutation Unmark($moduleId: String!) {
      delete_module_progress(where: { module_id: { _eq: $moduleId } }) {
        affected_rows
      }
    }`,
    variables: { moduleId },
  });
  if (body.errors?.length) {
    throw new Error(body.errors.map((e) => e.message).join(", "));
  }
}

/** Etunimi Nhost-käyttäjän sessiosta (metadata.first_name tai displayName). */
export function firstNameFromSession(
  session: StoredSession | null,
): string | null {
  if (!session?.user) return null;
  const meta = session.user.metadata as { first_name?: unknown } | undefined;
  if (typeof meta?.first_name === "string" && meta.first_name) {
    return meta.first_name;
  }
  return session.user.displayName || null;
}
