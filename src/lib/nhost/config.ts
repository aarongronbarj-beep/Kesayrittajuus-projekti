export function isNhostConfigured(): boolean {
  return Boolean(
    process.env.NHOST_SUBDOMAIN && process.env.NHOST_REGION,
  );
}
