export type OvertureHostTheme = 'overture' | 'claude' | 'chatgpt' | 'codex';
export type OvertureColorScheme = 'system' | 'light' | 'dark';

const HOST_STORAGE_KEY = 'overture.embeddedHost';
const SCHEME_STORAGE_KEY = 'overture.embeddedColorScheme';

const HOST_ALIASES: Record<string, OvertureHostTheme> = {
  anthropic: 'claude',
  claude: 'claude',
  'claude-desktop': 'claude',
  chatgpt: 'chatgpt',
  openai: 'chatgpt',
  codex: 'codex',
  'openai-codex': 'codex',
  overture: 'overture',
};

const HOST_LABELS: Record<OvertureHostTheme, string> = {
  overture: 'Overture',
  claude: 'Claude Desktop',
  chatgpt: 'ChatGPT',
  codex: 'Codex',
};

export function normalizeHostTheme(value: string | null): OvertureHostTheme {
  if (!value) {
    return 'overture';
  }

  return HOST_ALIASES[value.trim().toLowerCase()] ?? 'overture';
}

export function normalizeColorScheme(value: string | null): OvertureColorScheme {
  if (value === 'light' || value === 'dark') {
    return value;
  }

  return 'system';
}

function ensureColorSchemeMeta(): HTMLMetaElement {
  const existing = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (existing) {
    return existing;
  }

  const meta = document.createElement('meta');
  meta.name = 'color-scheme';
  document.head.prepend(meta);
  return meta;
}

function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.warn(`[Overture] Unable to read ${key} from localStorage`, error);
    return null;
  }
}

function writeStoredValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`[Overture] Unable to persist ${key} to localStorage`, error);
  }
}

function resolveHostFromParams(params: URLSearchParams): OvertureHostTheme {
  const explicitHost =
    params.get('host') ??
    params.get('overtureHost') ??
    params.get('overture-host') ??
    params.get('theme');

  if (explicitHost) {
    const host = normalizeHostTheme(explicitHost);
    writeStoredValue(HOST_STORAGE_KEY, host);
    return host;
  }

  return normalizeHostTheme(readStoredValue(HOST_STORAGE_KEY));
}

function resolveSchemeFromParams(params: URLSearchParams): OvertureColorScheme {
  const explicitScheme =
    params.get('scheme') ??
    params.get('colorScheme') ??
    params.get('color-scheme');

  if (explicitScheme) {
    const scheme = normalizeColorScheme(explicitScheme);
    writeStoredValue(SCHEME_STORAGE_KEY, scheme);
    return scheme;
  }

  return normalizeColorScheme(readStoredValue(SCHEME_STORAGE_KEY));
}

export function applyOvertureHostTheme(location: Location = window.location) {
  const params = new URLSearchParams(location.search);
  const host = resolveHostFromParams(params);
  const scheme = resolveSchemeFromParams(params);
  const root = document.documentElement;

  root.dataset.overtureHost = host;
  if (scheme === 'system') {
    delete root.dataset.overtureScheme;
  } else {
    root.dataset.overtureScheme = scheme;
  }

  const colorScheme = host === 'overture'
    ? 'dark'
    : scheme === 'system'
      ? 'light dark'
      : scheme;
  root.style.colorScheme = colorScheme;
  ensureColorSchemeMeta().content = colorScheme;

  return { host, scheme };
}

export function getAppliedHostTheme(): OvertureHostTheme {
  return normalizeHostTheme(document.documentElement.dataset.overtureHost ?? null);
}

export function getAppliedColorScheme(): OvertureColorScheme {
  return normalizeColorScheme(document.documentElement.dataset.overtureScheme ?? null);
}

export function getHostThemeLabel(host: OvertureHostTheme): string {
  return HOST_LABELS[host];
}

export function createEmbeddedPaneUrl(host = getAppliedHostTheme(), scheme = getAppliedColorScheme()): string {
  const url = new URL(window.location.href);
  url.searchParams.set('host', host);
  url.searchParams.delete('overtureHost');
  url.searchParams.delete('overture-host');
  url.searchParams.delete('theme');

  if (scheme === 'system') {
    url.searchParams.delete('scheme');
    url.searchParams.delete('colorScheme');
    url.searchParams.delete('color-scheme');
  } else {
    url.searchParams.set('scheme', scheme);
    url.searchParams.delete('colorScheme');
    url.searchParams.delete('color-scheme');
  }

  return url.toString();
}
