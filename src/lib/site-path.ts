export function normalizeBase(base: string): string {
  const trimmed = base.trim().replace(/^\/+|\/+$/g, '');
  return trimmed.length === 0 ? '/' : `/${trimmed}`;
}

export function withBase(path: string, base: string): string {
  const normalizedBase = normalizeBase(base);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return normalizedBase === '/' ? normalizedPath : `${normalizedBase}${normalizedPath}`;
}

export function stripBase(pathname: string, base: string): string {
  const normalizedBase = normalizeBase(base);
  if (normalizedBase === '/') {
    return pathname || '/';
  }
  if (pathname === normalizedBase || pathname === `${normalizedBase}/`) {
    return '/';
  }
  if (pathname.startsWith(`${normalizedBase}/`)) {
    return pathname.slice(normalizedBase.length);
  }
  return pathname || '/';
}
