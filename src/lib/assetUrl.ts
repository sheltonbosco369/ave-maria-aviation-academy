/**
 * Resolves public and unbundled asset paths against Vite's configured BASE_URL,
 * ensuring assets load cleanly both at root ("/") and under GitHub Pages subpaths
 * (e.g. "/<repo-name>/"). Safe to import in Node.js (server.ts) as well.
 */
export function getBasePath(): string {
  const envBase =
    typeof import.meta !== 'undefined' &&
    (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL;

  if (!envBase || envBase === './') {
    return '/';
  }
  return envBase.endsWith('/') ? envBase : `${envBase}/`;
}

export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(?:https?:|data:|blob:|mailto:|tel:)/i.test(path)) {
    return path;
  }
  const base = getBasePath();
  const normalizedPath = path.replace(/^\/+/, '');
  return `${base}${normalizedPath}`;
}
