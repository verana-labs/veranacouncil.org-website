export function localPath(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  let url: URL;
  try {
    url = new URL(value, "https://local.invalid");
  } catch {
    return fallback;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return fallback;
  if (url.pathname.startsWith("//")) return fallback;
  return url.pathname + url.search + url.hash;
}
