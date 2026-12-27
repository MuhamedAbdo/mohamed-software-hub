export const DEFAULT_LOCALE = 'en';

export const SUPPORTED_LOCALES = ['en'];

export const LOCALE_META = {
  en: { label: 'English', dir: 'ltr' },
  // ar: { label: 'العربية', dir: 'rtl' },
};

const messages = {
  en: {
    'meta.homeTitle': 'Mohamed Software Hub — Apps & tools, one download away',
    'meta.homeDescription':
      "Download Mohamed's Android apps, Windows programs, and Linux builds directly from GitHub Releases. No account required.",

    'a11y.skip': 'Skip to main content',

    'nav.homeAria': 'Mohamed Software Hub — home',
    'nav.primary': 'Primary',
    'nav.footerLabel': 'Footer',
    'nav.apps': 'Apps',
    'nav.how': 'How it works',
    'nav.browse': 'Browse apps',

    'notice.demo':
      'Demo catalog — every listing below is sample data. Replace the placeholder download links in data/apps.json with your real GitHub Releases assets.',

    'hero.eyebrow': 'Independent software hub',
    'hero.statsLabel': 'Catalog at a glance',
    'hero.latestRegion': 'Latest release',
    'hero.titleLine1': 'Apps & tools,',
    'hero.titleAccent': 'one download away.',
    'hero.lead':
      'Android apps, Windows programs, and Linux builds by Mohamed — with clear release notes and direct downloads from GitHub Releases. No accounts. No redirects. No waiting.',
    'hero.browse': 'Browse the catalog',
    'hero.how': 'How downloads work',
    'hero.statApps': 'Apps & tools',
    'hero.statPlatforms': 'Platforms',
    'hero.statAccounts': 'Accounts needed',
    'hero.consoleTitle': 'hub · latest-release',
    'hero.consoleTag': 'live feed',
    'hero.consoleCommand': 'hub latest',
    'hero.latestBadge': 'Latest release',
    'hero.viewRelease': 'View release',
    'hero.consoleMeta': 'Direct from GitHub Releases',

    'catalog.eyebrow': 'The catalog',
    'catalog.title': 'Find your next install.',
    'catalog.lead':
      'Search by name, filter by platform, and open any listing for release notes and download details.',
    'catalog.searchLabel': 'Search apps',
    'catalog.searchPlaceholder': 'Search apps by name or description…',
    'catalog.searchHint': 'Press / to search',
    'catalog.clearSearch': 'Clear search',
    'catalog.filterLabel': 'Filter by platform',
    'catalog.all': 'All platforms',
    'catalog.resultCount': 'Showing {shown} of {total} apps',
    'catalog.loading': 'Loading the catalog…',
    'catalog.emptyTitle': 'No apps match your search.',
    'catalog.emptyBody': 'Try a different keyword or clear the filters to see the full catalog.',
    'catalog.emptyAction': 'Clear search & filters',
    'catalog.errorTitle': "We couldn't load the catalog.",
    'catalog.errorBody':
      'Make sure the site is served over HTTP and that data/apps.json is valid and available.',
    'catalog.retry': 'Try again',
    'catalog.noAppsTitle': 'No apps published yet.',
    'catalog.noAppsBody':
      'New releases will appear here as soon as they are added to data/apps.json.',

    'platform.android': 'Android',
    'platform.windows': 'Windows',
    'platform.linux': 'Linux',

    'card.sample': 'Sample',
    'card.download': 'Download',
    'card.details': 'Details',
    'card.version': 'Version',
    'card.updated': 'Updated',
    'card.size': 'Size',
    'card.downloadAria': 'Download {name} v{version} for {platform}',
    'card.detailsAria': 'View details for {name}',
    'card.unavailable': 'Link unavailable',
    'card.unavailableTitle': 'This download URL is not a direct GitHub Releases asset link yet.',

    'how.eyebrow': 'How it works',
    'how.title': 'From listing to install in three steps.',
    'how.lead': 'No checkout, no account, and no file locker in between.',
    'how.step1Title': 'Pick your app',
    'how.step1Body':
      'Filter by Android, Windows, or Linux, then check the version, file size, and release notes.',
    'how.step2Title': 'Press Download',
    'how.step2Body':
      'Every button points straight to the release file on GitHub Releases — never to a landing page.',
    'how.step3Title': 'Install and go',
    'how.step3Body':
      'Your browser saves the file directly. APK, EXE, MSI, ZIP, AppImage, DEB, and RPM are all supported.',

    'footer.tagline':
      'Apps and tools by Mohamed. Built with care and delivered directly from GitHub Releases.',
    'footer.note': 'No accounts. No redirects. Just software.',
    'footer.rights': '© {year} Mohamed Software Hub. All rights reserved.',
    'footer.demoNote': 'Demo catalog — all listings and download links are sample data.',

    'details.breadcrumbLabel': 'Breadcrumb',
    'details.back': 'Back to all apps',
    'details.loading': 'Loading release…',
    'details.factVersion': 'Version',
    'details.factUpdated': 'Last updated',
    'details.factSize': 'File size',
    'details.factFormat': 'File format',
    'details.notesEyebrow': 'Release notes',
    'details.whatsNew': "What's new in v{version}",
    'details.released': 'Released {date}',
    'details.downloadTitle': 'Direct download',
    'details.downloadSubtitle': 'Hosted on GitHub Releases',
    'details.file': 'File',
    'details.downloadVersion': 'Download v{version}',
    'details.downloadAria': 'Download {name} v{version} for {platform}',
    'details.directNote':
      'Your browser downloads the file straight from GitHub Releases. No account and no redirect page.',
    'details.demoTitle': 'Sample listing',
    'details.demoBody':
      'This is demo data, so no file is attached yet. In data/apps.json, replace downloadUrl with your real release asset link and remove the demo flag.',
    'details.metaTitle': '{name} — Mohamed Software Hub',
    'details.metaDescription': 'Download {name} v{version} for {platform}. {description}',
    'details.notFoundEyebrow': 'Release not found',
    'details.notFoundTitle': "We couldn't find that app.",
    'details.notFoundBody':
      'The link may be outdated, or the app may have been removed from the catalog.',
    'details.notFoundAction': 'Back to the catalog',
    'details.relatedEyebrow': 'Keep exploring',
    'details.relatedTitle': 'More for {platform}',
    'details.viewAll': 'View all apps',
    'details.errorTitle': "We couldn't load this release.",

    'toast.demoDownload':
      'Sample listing — no file is attached yet. Add your GitHub Releases URL in data/apps.json to enable this download.',
  },
};

function resolveLocale() {
  let requested = null;
  try {
    requested = new URLSearchParams(window.location.search).get('lang');
  } catch {
    requested = null;
  }
  if (requested && SUPPORTED_LOCALES.includes(requested)) return requested;
  return DEFAULT_LOCALE;
}

let currentLocale = resolveLocale();

export function getLocale() {
  return currentLocale;
}

export function getDirection(locale = currentLocale) {
  return LOCALE_META[locale]?.dir ?? 'ltr';
}

export function setLocale(locale) {
  if (SUPPORTED_LOCALES.includes(locale)) currentLocale = locale;
  return currentLocale;
}

export function t(key, vars = {}) {
  const table = messages[currentLocale] ?? messages[DEFAULT_LOCALE];
  const template = table[key] ?? messages[DEFAULT_LOCALE][key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function applyTranslations(root = document) {
  const lang = currentLocale;
  document.documentElement.lang = lang;
  document.documentElement.dir = getDirection(lang);
  const vars = { year: new Date().getFullYear() };

  root.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n, vars);
  });

  root.querySelectorAll('[data-i18n-attr]').forEach((node) => {
    node.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((part) => part.trim());
      if (attr && key) node.setAttribute(attr, t(key, vars));
    });
  });
}
