/** localStorage wrapped so a blocked or private store never breaks the page. */

const PREFIX = 'eskar:';

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the page keeps working without memory */
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export type ThemePref = 'system' | 'dark' | 'light';

export function getTheme(): ThemePref {
  try {
    const t = localStorage.getItem(PREFIX + 'theme');
    return t === 'dark' || t === 'light' ? t : 'system';
  } catch {
    return 'system';
  }
}

export function applyTheme(t: ThemePref): void {
  const root = document.documentElement;
  if (t === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', t);
  try {
    if (t === 'system') localStorage.removeItem(PREFIX + 'theme');
    else localStorage.setItem(PREFIX + 'theme', t);
  } catch {
    /* ignore */
  }
}
