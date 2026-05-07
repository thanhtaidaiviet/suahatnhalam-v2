export function resolveImageUrl(input?: string | null): string {
  if (!input) return '';

  const src = String(input).trim();
  if (!src) return '';

  // Absolute URL
  if (/^https?:\/\//i.test(src)) return src;

  // Protocol-relative URL
  if (src.startsWith('//')) return `https:${src}`;

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');
  const cdnBase = (process.env.NEXT_PUBLIC_CDN_URL || apiBase).replace(/\/$/, '');

  // Root-relative paths can be either:
  // - API-served paths (e.g. "/api/...", "/uploads/...") → use API base
  // - CDN/public asset paths (e.g. "/products/...", "/images/...") → use CDN base
  //
  // Previously we always prefixed apiBase which breaks CDN paths that start with "/".
  if (src.startsWith('/')) {
    const isApiPath =
      src.startsWith('/api/') ||
      src.startsWith('/uploads/') ||
      src.startsWith('/upload/') ||
      src.startsWith('/static/') ||
      src.startsWith('/public/');

    const base = isApiPath ? apiBase : cdnBase;
    return `${base}${src}`;
  }

  // Otherwise treat it as a CDN key/path (e.g. "products/abc.webp")
  return `${cdnBase}/${src.replace(/^\//, '')}`;
}

