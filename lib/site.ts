export function getPublicSiteUrl(): string | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return undefined;

  try {
    const normalized = /^[a-z][a-z\d+.-]*:\/\//iu.test(configured) ? configured : `https://${configured}`;
    const url = new URL(normalized);
    const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
    const validProtocol = url.protocol === "https:" || (url.protocol === "http:" && localHosts.has(url.hostname));
    if (!validProtocol || url.username || url.password) return undefined;
    return url.origin.replace(/\/$/, "");
  } catch {
    return undefined;
  }
}
