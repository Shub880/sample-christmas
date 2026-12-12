export interface GreetingParams {
  to: string;
  from: string;
}

function sanitizeName(raw: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32);
}

export function getGreetingParams(): GreetingParams {
  if (typeof window === 'undefined') return { to: '', from: '' };
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      to: sanitizeName(params.get('to')),
      from: sanitizeName(params.get('from'))
    };
  } catch {
    return { to: '', from: '' };
  }
}

export function buildPersonalizedUrl(to: string, from: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  const cleanTo = sanitizeName(to);
  const cleanFrom = sanitizeName(from);
  if (cleanTo) url.searchParams.set('to', cleanTo);
  if (cleanFrom) url.searchParams.set('from', cleanFrom);
  return url.toString();
}
