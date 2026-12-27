import { getLocale, t } from './i18n.js';

export const PLATFORMS = ['android', 'windows', 'linux'];

export const PLATFORM_ICONS = {
  android: 'assets/icons/platform-android.svg',
  windows: 'assets/icons/platform-windows.svg',
  linux: 'assets/icons/platform-linux.svg',
};

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ICON_PATTERN = /^assets\/icons\/[A-Za-z0-9][A-Za-z0-9/_-]*\.(?:svg|png|webp|jpe?g)$/i;
const RELEASE_ASSET_PATH = /^\/([^/]+)\/([^/]+)\/releases\/download\/([^/]+)\/([^/]+)$/;
const REQUIRED_TEXT_FIELDS = [
  'id',
  'name',
  'description',
  'icon',
  'platform',
  'version',
  'releaseDate',
  'fileSize',
  'downloadUrl',
];

export class CatalogError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'CatalogError';
  }
}

export function isDirectReleaseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return false;
  }
  return (
    url.protocol === 'https:' &&
    url.hostname === 'github.com' &&
    url.port === '' &&
    RELEASE_ASSET_PATH.test(url.pathname) &&
    !url.search &&
    !url.hash
  );
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getFileName(downloadUrl) {
  try {
    const segment = new URL(downloadUrl).pathname.split('/').filter(Boolean).pop() ?? '';
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
}

export function getFileFormat(downloadUrl) {
  const name = getFileName(downloadUrl).toLowerCase();
  if (name.endsWith('.tar.gz')) return 'tar.gz';
  if (name.endsWith('.tar.xz')) return 'tar.xz';
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1) : 'file';
}

export function formatFileFormat(format) {
  const special = { appimage: 'AppImage', 'tar.gz': 'TAR.GZ', 'tar.xz': 'TAR.XZ' };
  return special[format] ?? format.toUpperCase();
}

function normalizeApp(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { errors: ['entry is not an object'] };
  }

  const errors = [];
  for (const field of REQUIRED_TEXT_FIELDS) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (!Array.isArray(raw.changelog) || raw.changelog.length === 0) {
    errors.push('changelog must be a non-empty array');
  } else if (raw.changelog.some((item) => typeof item !== 'string' || !item.trim())) {
    errors.push('every changelog entry must be a non-empty string');
  }

  if (errors.length) return { errors };

  const app = {
    id: raw.id.trim(),
    name: raw.name.trim(),
    description: raw.description.trim(),
    icon: raw.icon.trim(),
    platform: raw.platform.trim().toLowerCase(),
    version: raw.version.trim().replace(/^v(?=\d)/i, ''),
    releaseDate: raw.releaseDate.trim(),
    fileSize: raw.fileSize.trim(),
    downloadUrl: raw.downloadUrl.trim(),
    changelog: raw.changelog.map((item) => item.trim()),
    demo: raw.demo === true,
  };

  if (!ID_PATTERN.test(app.id)) errors.push('id may only contain lowercase letters, numbers, and single hyphens');
  if (!PLATFORMS.includes(app.platform)) errors.push(`platform must be one of: ${PLATFORMS.join(', ')}`);
  if (!isValidIsoDate(app.releaseDate)) errors.push('releaseDate must be a valid YYYY-MM-DD date');
  if (!ICON_PATTERN.test(app.icon) || app.icon.includes('..')) {
    errors.push('icon must be a local file inside assets/icons/');
  }

  const validDownloadUrl = isDirectReleaseUrl(app.downloadUrl);

  if (errors.length) return { errors };

  return {
    app: {
      ...app,
      fileName: getFileName(app.downloadUrl),
      fileFormat: getFileFormat(app.downloadUrl),
      formatLabel: formatFileFormat(getFileFormat(app.downloadUrl)),
      validDownloadUrl,
      downloadable: !app.demo && validDownloadUrl,
      searchText: [app.id, app.name, app.description, app.platform, t(`platform.${app.platform}`)]
        .join(' ')
        .toLowerCase(),
    },
    warnings: validDownloadUrl
      ? []
      : ['downloadUrl is not a direct GitHub Releases asset URL (https://github.com/<owner>/<repo>/releases/download/<tag>/<file>)'],
  };
}

function normalizeCatalog(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.apps)) {
    throw new CatalogError('apps.json must contain an "apps" array.');
  }

  const apps = [];
  const seenIds = new Set();

  payload.apps.forEach((raw, index) => {
    const { app, errors = [], warnings = [] } = normalizeApp(raw);
    if (errors.length) {
      console.warn(`[Mohamed Software Hub] Skipped apps[${index}]: ${errors.join('; ')}`);
      return;
    }
    if (seenIds.has(app.id)) {
      console.warn(`[Mohamed Software Hub] Skipped apps[${index}]: duplicate id "${app.id}"`);
      return;
    }
    warnings.forEach((warning) => console.warn(`[Mohamed Software Hub] "${app.id}": ${warning}`));
    seenIds.add(app.id);
    apps.push(app);
  });

  apps.sort(
    (a, b) => b.releaseDate.localeCompare(a.releaseDate) || a.name.localeCompare(b.name, 'en'),
  );

  return {
    meta: {
      schemaVersion: Number(payload.meta?.schemaVersion) || 1,
      catalogUpdatedAt: isValidIsoDate(payload.meta?.catalogUpdatedAt)
        ? payload.meta.catalogUpdatedAt
        : null,
      demo: payload.meta?.demo === true,
    },
    apps,
  };
}

export async function loadCatalog(url = 'data/apps.json') {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (cause) {
    throw new CatalogError('Network error while loading the catalog.', { cause });
  }

  if (!response.ok) {
    throw new CatalogError(`Catalog request failed with HTTP ${response.status}.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (cause) {
    throw new CatalogError('apps.json is not valid JSON.', { cause });
  }

  return normalizeCatalog(payload);
}

function normalizeSearch(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function filterApps(apps, { platform = 'all', query = '' } = {}) {
  const tokens = normalizeSearch(query).split(/\s+/).filter(Boolean);
  return apps.filter((app) => {
    if (platform !== 'all' && app.platform !== platform) return false;
    if (!tokens.length) return true;
    const haystack = normalizeSearch(app.searchText);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function getAppById(apps, id) {
  return apps.find((app) => app.id === id) ?? null;
}

export function getPlatformCounts(apps) {
  const counts = { all: apps.length, android: 0, windows: 0, linux: 0 };
  apps.forEach((app) => {
    counts[app.platform] += 1;
  });
  return counts;
}

export function formatDate(isoDate, locale = getLocale()) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  const intlLocale = locale === 'en' ? 'en-US' : locale;
  return new Intl.DateTimeFormat(intlLocale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (char) => entities[char]);
}

export function appUrl(app) {
  return `app.html?id=${encodeURIComponent(app.id)}`;
}
