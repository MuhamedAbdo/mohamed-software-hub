import { SUPPORTED_LOCALES, getIntlLocale, getLocale, translateIn, withLocale } from './i18n.js';

export const PLATFORMS = ['android', 'windows', 'linux'];

export const PLATFORM_ICONS = {
  android: 'assets/icons/platform-android.svg',
  windows: 'assets/icons/platform-windows.svg',
  linux: 'assets/icons/platform-linux.svg',
};

const ID_PATTERN = /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ICON_PATTERN = /^assets\/icons\/[A-Za-z0-9][A-Za-z0-9/_-]*\.(?:svg|png|webp|jpe?g)$/i;
const GALLERY_SRC_PATTERN = /^assets\/screenshots\/[A-Za-z0-9-]+\/[A-Za-z0-9-]+\.(?:png|webp|jpe?g)$/i;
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
  constructor(message, options = {}) {
    super(message, options);
    this.name = 'CatalogError';
    this.code = options.code ?? 'unknown';
    this.vars = options.vars ?? {};
  }
}

const CATALOG_ERROR_KEYS = {
  network: 'catalog.errorNetwork',
  http: 'catalog.errorHttp',
  'invalid-json': 'catalog.errorInvalidJson',
  'invalid-catalog': 'catalog.errorInvalidCatalog',
};

export function catalogErrorMessage(error, locale = getLocale()) {
  const key = CATALOG_ERROR_KEYS[error?.code] ?? 'catalog.errorUnknown';
  return translateIn(locale, key, error?.vars ?? {});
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
  return getFileFormatFromName(getFileName(downloadUrl));
}

function getFileFormatFromName(fileName) {
  const name = String(fileName ?? '').toLowerCase();
  if (name.endsWith('.tar.gz')) return 'tar.gz';
  if (name.endsWith('.tar.xz')) return 'tar.xz';
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1) : 'file';
}

export function formatFileFormat(format) {
  const special = { appimage: 'AppImage', 'tar.gz': 'TAR.GZ', 'tar.xz': 'TAR.XZ' };
  return special[format] ?? format.toUpperCase();
}

export function isMultiPlatformApp(app) {
  return Array.isArray(app?.platforms) && app.platforms.length > 0;
}

export function appPlatforms(app) {
  if (!app) return [];
  if (isMultiPlatformApp(app)) {
    return [...new Set(app.platforms.map((variant) => variant.platform))];
  }
  return app.platform ? [app.platform] : [];
}

export function getAppContent(app, locale = getLocale()) {
  const localized = app?.localized?.[locale] ?? {};
  return {
    name: localized.name ?? app?.name ?? '',
    description: localized.description ?? app?.description ?? '',
    dedication: localized.dedication ?? '',
    interfaceNote: localized.interfaceNote ?? '',
    onlineNote: localized.onlineNote ?? '',
    highlights: localized.highlights ?? [],
    platformNotes: localized.platforms ?? {},
  };
}

function formatSizeBytes(bytes) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

function formatMultiSize(platforms) {
  if (platforms.every((variant) => Number.isFinite(variant.sizeBytes))) {
    return formatSizeBytes(platforms.reduce((sum, variant) => sum + variant.sizeBytes, 0));
  }
  return platforms.map((variant) => variant.fileSize).join(' · ');
}

function normalizeLocalizedContent(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const localized = {};
  for (const locale of SUPPORTED_LOCALES) {
    const entry = raw[locale];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const content = {};
    for (const field of ['name', 'description', 'dedication', 'interfaceNote', 'onlineNote']) {
      if (typeof entry[field] === 'string' && entry[field].trim()) {
        content[field] = entry[field].trim();
      }
    }
    if (Array.isArray(entry.highlights)) {
      const highlights = entry.highlights
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim());
      if (highlights.length) content.highlights = highlights;
    }
    if (entry.platforms && typeof entry.platforms === 'object' && !Array.isArray(entry.platforms)) {
      const notes = {};
      for (const [platform, note] of Object.entries(entry.platforms)) {
        if (PLATFORMS.includes(platform) && typeof note === 'string' && note.trim()) {
          notes[platform] = note.trim();
        }
      }
      if (Object.keys(notes).length) content.platforms = notes;
    }
    if (Object.keys(content).length) localized[locale] = content;
  }
  return localized;
}

function normalizeGallery(raw) {
  if (!Array.isArray(raw)) return [];
  const gallery = [];
  const seenSrc = new Set();

  raw.forEach((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;
    const src = typeof item.src === 'string' ? item.src.trim() : '';
    if (!GALLERY_SRC_PATTERN.test(src) || src.includes('..') || seenSrc.has(src)) return;

    const alt = item.alt && typeof item.alt === 'object' && !Array.isArray(item.alt) ? item.alt : {};
    const altEntry = {};
    for (const locale of SUPPORTED_LOCALES) {
      const value = typeof alt[locale] === 'string' ? alt[locale].trim() : '';
      if (value) altEntry[locale] = value;
    }
    if (!Object.keys(altEntry).length) return;

    const entry = { src, alt: altEntry };
    if (Number.isInteger(item.width) && item.width > 0 && item.width <= 4096) entry.width = item.width;
    if (Number.isInteger(item.height) && item.height > 0 && item.height <= 4096) entry.height = item.height;

    seenSrc.add(src);
    gallery.push(entry);
  });

  return gallery;
}

function normalizePlatformVariant(raw, appDemo, appComingSoon = false) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { errors: ['platform entry is not an object'] };
  }

  const errors = [];
  for (const field of ['platform', 'version', 'releaseDate', 'fileSize']) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  let changelog = [];
  if (raw.changelog !== undefined) {
    if (!Array.isArray(raw.changelog) || raw.changelog.length === 0) {
      errors.push('changelog must be a non-empty array when provided');
    } else if (raw.changelog.some((item) => typeof item !== 'string' || !item.trim())) {
      errors.push('every changelog entry must be a non-empty string');
    } else {
      changelog = raw.changelog.map((item) => item.trim());
    }
  }

  if (errors.length) return { errors };

  const platform = raw.platform.trim().toLowerCase();
  const version = raw.version.trim().replace(/^v(?=\d)/i, '');
  const releaseDate = raw.releaseDate.trim();
  const fileSize = raw.fileSize.trim();
  const downloadUrl = typeof raw.downloadUrl === 'string' ? raw.downloadUrl.trim() : '';
  const explicitFileName =
    typeof raw.fileName === 'string' && raw.fileName.trim() ? raw.fileName.trim() : '';
  const fileName = explicitFileName || getFileName(downloadUrl);

  if (!PLATFORMS.includes(platform)) errors.push(`platform must be one of: ${PLATFORMS.join(', ')}`);
  if (!isValidIsoDate(releaseDate)) errors.push('releaseDate must be a valid YYYY-MM-DD date');
  if (!fileName) errors.push('either fileName or a readable downloadUrl must be provided');
  if (/[\\/]/.test(fileName)) errors.push('fileName must not contain path separators');

  if (errors.length) return { errors };

  const fileFormat = getFileFormatFromName(fileName);
  const validDownloadUrl = isDirectReleaseUrl(downloadUrl);
  const sizeBytes =
    Number.isInteger(raw.sizeBytes) && raw.sizeBytes > 0 ? raw.sizeBytes : undefined;
  const sha256 =
    typeof raw.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(raw.sha256.trim())
      ? raw.sha256.trim().toLowerCase()
      : undefined;

  return {
    variant: {
      platform,
      version,
      releaseDate,
      fileSize,
      fileName,
      fileFormat,
      formatLabel: formatFileFormat(fileFormat),
      downloadUrl,
      validDownloadUrl,
      downloadable: !appDemo && !appComingSoon && validDownloadUrl,
      demo: appDemo,
      comingSoon: appComingSoon,
      ...(Number.isFinite(sizeBytes) ? { sizeBytes } : {}),
      ...(sha256 ? { sha256 } : {}),
      ...(changelog.length ? { changelog } : {}),
    },
    warnings:
      downloadUrl && !validDownloadUrl
        ? ['downloadUrl is not a direct GitHub Releases asset URL (https://github.com/<owner>/<repo>/releases/download/<tag>/<file>)']
        : [],
  };
}

function normalizeMultiPlatformApp(raw) {
  const errors = [];
  for (const field of ['id', 'name', 'description', 'icon']) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  if (!Array.isArray(raw.platforms) || raw.platforms.length === 0) {
    errors.push('platforms must be a non-empty array');
  }
  if (errors.length) return { errors };

  const id = raw.id.trim();
  const icon = raw.icon.trim();
  if (!ID_PATTERN.test(id)) errors.push('id may only contain lowercase letters, numbers, and single hyphens or underscores');
  if (!ICON_PATTERN.test(icon) || icon.includes('..')) {
    errors.push('icon must be a local file inside assets/icons/');
  }
  if (errors.length) return { errors };

  const demo = raw.demo === true;
  const comingSoon = raw.comingSoon === true;
  const platforms = [];
  const warnings = [];
  const seenPlatforms = new Set();

  raw.platforms.forEach((entry, index) => {
    const result = normalizePlatformVariant(entry, demo, comingSoon);
    if (result.errors?.length) {
      errors.push(`platforms[${index}]: ${result.errors.join('; ')}`);
      return;
    }
    if (seenPlatforms.has(result.variant.platform)) {
      errors.push(`platforms[${index}]: duplicate platform "${result.variant.platform}"`);
      return;
    }
    seenPlatforms.add(result.variant.platform);
    warnings.push(...result.warnings.map((warning) => `platforms[${index}]: ${warning}`));
    platforms.push(result.variant);
  });

  if (errors.length) return { errors };

  const localized = normalizeLocalizedContent(raw.localized);
  const gallery = normalizeGallery(raw.gallery);
  const latestReleaseDate = platforms
    .map((variant) => variant.releaseDate)
    .sort((a, b) => b.localeCompare(a))[0];
  const primary = platforms[0];
  const localizedText = Object.values(localized).flatMap((entry) => [
    entry.name ?? '',
    entry.description ?? '',
    entry.onlineNote ?? '',
    entry.interfaceNote ?? '',
    ...(entry.highlights ?? []),
    ...Object.values(entry.platforms ?? {}),
  ]);
  const platformTerms = platforms.flatMap((variant) => [
    variant.platform,
    ...SUPPORTED_LOCALES.map((locale) => translateIn(locale, `platform.${variant.platform}`)),
  ]);
  const searchText = [
    id,
    raw.name.trim(),
    raw.description.trim(),
    ...localizedText,
    ...platformTerms,
  ]
    .join(' ')
    .toLowerCase();

  return {
    app: {
      id,
      name: raw.name.trim(),
      description: raw.description.trim(),
      icon,
      localized,
      ...(gallery.length ? { gallery } : {}),
      platforms,
      platform: primary.platform,
      version: primary.version,
      releaseDate: latestReleaseDate,
      fileSize: formatMultiSize(platforms),
      formatLabel: [...new Set(platforms.map((variant) => variant.formatLabel))].join(' · '),
      downloadUrl: '',
      fileName: '',
      fileFormat: '',
      validDownloadUrl: false,
      downloadable: !demo && !comingSoon && platforms.some((variant) => variant.downloadable),
      changelog: [],
      demo,
      comingSoon,
      searchText,
    },
    warnings,
  };
}

function normalizeApp(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { errors: ['entry is not an object'] };
  }

  if (Array.isArray(raw.platforms)) return normalizeMultiPlatformApp(raw);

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

  const gallery = normalizeGallery(raw.gallery);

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
    comingSoon: raw.comingSoon === true,
  };

  if (!ID_PATTERN.test(app.id)) errors.push('id may only contain lowercase letters, numbers, and single hyphens or underscores');
  if (!PLATFORMS.includes(app.platform)) errors.push(`platform must be one of: ${PLATFORMS.join(', ')}`);
  if (!isValidIsoDate(app.releaseDate)) errors.push('releaseDate must be a valid YYYY-MM-DD date');
  if (!ICON_PATTERN.test(app.icon) || app.icon.includes('..')) {
    errors.push('icon must be a local file inside assets/icons/');
  }

  const validDownloadUrl = isDirectReleaseUrl(app.downloadUrl);

  if (errors.length) return { errors };

  const platformTerms = SUPPORTED_LOCALES.map((locale) =>
    translateIn(locale, `platform.${app.platform}`),
  );

  return {
    app: {
      ...app,
      ...(gallery.length ? { gallery } : {}),
      fileName: getFileName(app.downloadUrl),
      fileFormat: getFileFormat(app.downloadUrl),
      formatLabel: formatFileFormat(getFileFormat(app.downloadUrl)),
      validDownloadUrl,
      downloadable: !app.demo && !app.comingSoon && validDownloadUrl,
      searchText: [app.id, app.name, app.description, app.platform, ...platformTerms]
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
    throw new CatalogError('apps.json must contain an "apps" array.', { code: 'invalid-catalog' });
  }

  const apps = [];
  const seenIds = new Set();

  payload.apps.forEach((raw, index) => {
    if (raw?.hidden === true) return;
    const { app, errors = [], warnings = [] } = normalizeApp(raw);
    if (errors.length) {
      console.warn(`[Madar] Skipped apps[${index}]: ${errors.join('; ')}`);
      return;
    }
    if (seenIds.has(app.id)) {
      console.warn(`[Madar] Skipped apps[${index}]: duplicate id "${app.id}"`);
      return;
    }
    warnings.forEach((warning) => console.warn(`[Madar] "${app.id}": ${warning}`));
    seenIds.add(app.id);
    apps.push(app);
  });

  apps.sort((a, b) => {
    // Zaad is always first
    if (a.id === 'zaad' && b.id !== 'zaad') return -1;
    if (b.id === 'zaad' && a.id !== 'zaad') return 1;
    // Then sort by release date, then name
    return b.releaseDate.localeCompare(a.releaseDate) || a.name.localeCompare(b.name, 'en');
  });

  return {
    meta: {
      schemaVersion: Number(payload.meta?.schemaVersion) || 1,
      catalogUpdatedAt: isValidIsoDate(payload.meta?.catalogUpdatedAt)
        ? payload.meta.catalogUpdatedAt
        : null,
      demo: apps.some((app) => app.demo),
    },
    apps,
  };
}

export async function loadCatalog(url = 'data/apps.json') {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } });
  } catch (cause) {
    throw new CatalogError('Network error while loading the catalog.', { code: 'network', cause });
  }

  if (!response.ok) {
    throw new CatalogError(`Catalog request failed with HTTP ${response.status}.`, {
      code: 'http',
      vars: { status: response.status },
    });
  }

  let payload;
  try {
    payload = await response.json();
  } catch (cause) {
    throw new CatalogError('apps.json is not valid JSON.', { code: 'invalid-json', cause });
  }

  return normalizeCatalog(payload);
}

function normalizeSearch(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/[\u200c-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();
}

export function filterApps(apps, { platform = 'all', query = '' } = {}) {
  const tokens = normalizeSearch(query).split(/\s+/).filter(Boolean);
  return apps.filter((app) => {
    if (platform !== 'all' && !appPlatforms(app).includes(platform)) return false;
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
    appPlatforms(app).forEach((platform) => {
      if (platform in counts && platform !== 'all') counts[platform] += 1;
    });
  });
  return counts;
}

export function formatDate(isoDate, locale = getLocale()) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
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

export function appUrl(app, locale = getLocale()) {
  return withLocale(`app.html?id=${encodeURIComponent(app.id)}`, locale);
}
