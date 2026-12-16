 













import { normalizeCountry } from './registry';

const HEADER_ORDER = ['x-country-code', 'x-vercel-ip-country', 'cf-ipcountry'] as const;

 



export function countryFromHeaders(headers: Headers): string {
  for (const header of HEADER_ORDER) {
    const value = headers.get(header);
    if (value) {
      const resolved = normalizeCountry(value);
      if (resolved !== 'XX') return resolved;
    }
  }
  return 'XX';
}

 
export function hostnameFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}