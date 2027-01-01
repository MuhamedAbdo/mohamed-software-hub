import { t } from './i18n.js';
import {
  appPlatforms,
  appUrl,
  escapeHtml,
  formatDate,
  getAppContent,
  isMultiPlatformApp,
} from './store.js';

const svg = (paths, extraClass = '') =>
  `<svg class="icon${extraClass ? ` ${extraClass}` : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const ICONS = {
  download: svg('<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  arrowRight: svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 'icon-arrow'),
  arrowLeft: svg('<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>', 'icon-arrow'),
  arrowDown: svg('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 5v6h-6"/>'),
  cloudDownload: svg('<path d="M7 18a5 5 0 0 1-.8-9.9A6.5 6.5 0 0 1 18.7 9.4 4.5 4.5 0 0 1 18 18"/><path d="M12 12v7"/><path d="m9 16.2 3 3 3-3"/>'),
  grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
  bolt: svg('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/>'),
  shieldCheck: svg('<path d="M12 3 5 6v5.5c0 4.3 2.9 7.7 7 9.5 4.1-1.8 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.3 10"/>'),
  share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7 15.4 6.3M8.6 13.3 15.4 17.7"/>'),
};

export function platformIcon(platform, extraClass = '') {
  const classes = ['platform-icon', extraClass].filter(Boolean).join(' ');
  return `<img class="${classes}" src="assets/icons/platform-${escapeHtml(platform)}.svg" alt="" width="18" height="18" aria-hidden="true">`;
}

export function platformBadge(platform) {
  return `<span class="platform-badge platform-${escapeHtml(platform)}">${platformIcon(platform)}<span>${escapeHtml(t(`platform.${platform}`))}</span></span>`;
}

export function platformBadges(app) {
  return appPlatforms(app).map(platformBadge).join('');
}

export function sampleBadge() {
  return `<span class="sample-badge"><span class="sample-badge-dot" aria-hidden="true"></span>${escapeHtml(t('card.sample'))}</span>`;
}

let toastTimer = null;
let toastState = null;

export function showToast(message, { duration = 5000, key = null, vars = {} } = {}) {
  let region = document.getElementById('toast-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'toast-region';
    region.className = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  region.classList.remove('is-visible');
  region.textContent = message;
  void region.offsetWidth;
  region.classList.add('is-visible');
  toastState = key ? { key, vars } : null;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    region.classList.remove('is-visible');
    toastState = null;
  }, duration);
}

window.addEventListener('localechange', () => {
  if (!toastState) return;
  const region = document.getElementById('toast-region');
  if (!region || !region.classList.contains('is-visible')) return;
  region.textContent = t(toastState.key, toastState.vars);
});

export async function shareApp(app, urlOverride = null) {
  const url = urlOverride
    ? new URL(urlOverride, window.location.href).href
    : new URL(appUrl(app), window.location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({ title: getAppContent(app).name, url });
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      showToast(t('toast.linkCopied'), { key: 'toast.linkCopied' });
    } else {
      showToast(url);
    }
  } catch (error) {
    showToast(url);
  }
}

export function downloadControl(
  app,
  { label, ariaLabel, className = 'btn btn-primary btn-download', unavailableTitle } = {},
) {
  if (app.comingSoon) {
    const title = escapeHtml(
      unavailableTitle ?? t('card.comingSoonTitle', { name: app.name ?? '' }),
    );
    return `<button type="button" class="${className} btn-coming-soon" disabled aria-disabled="true" aria-label="${title}" title="${title}">${ICONS.download}<span>${escapeHtml(t('card.comingSoon'))}</span></button>`;
  }

  const text = escapeHtml(label ?? t('card.download'));
  const aria = escapeHtml(
    ariaLabel ?? t('card.downloadAria', { name: app.name, version: app.version, platform: t(`platform.${app.platform}`) }),
  );

  if (app.demo) {
    return `<button type="button" class="${className}" data-download-demo="${escapeHtml(app.id)}" aria-label="${aria}">${ICONS.download}<span>${text}</span><span class="demo-dot" aria-hidden="true"></span></button>`;
  }

  if (!app.downloadable) {
    return `<button type="button" class="${className}" disabled title="${escapeHtml(unavailableTitle ?? t('card.unavailableTitle'))}">${ICONS.download}<span>${escapeHtml(t('card.unavailable'))}</span></button>`;
  }

  return `<a class="${className}" href="${escapeHtml(app.downloadUrl)}" download aria-label="${aria}">${ICONS.download}<span>${text}</span></a>`;
}

export function initDownloadFeedback() {
  document.addEventListener('click', (event) => {
    const demoButton = event.target.closest('[data-download-demo]');
    if (!demoButton) return;
    event.preventDefault();
    showToast(t('toast.demoDownload'), { key: 'toast.demoDownload' });
  });
}

function cardVersionMarkup(app, selectedPlatform = 'all') {
  if (!isMultiPlatformApp(app)) {
    return `<dd><bdi dir="ltr" class="mono">v${escapeHtml(app.version)}</bdi></dd>`;
  }
  if (selectedPlatform !== 'all') {
    const variant = app.platforms.find((item) => item.platform === selectedPlatform);
    return variant
      ? `<dd><bdi dir="ltr" class="mono">v${escapeHtml(variant.version)}</bdi></dd>`
      : '<dd><bdi dir="ltr" class="mono">—</bdi></dd>';
  }
  if (app.platforms.length === 1) {
    return `<dd><bdi dir="ltr" class="mono">v${escapeHtml(app.platforms[0].version)}</bdi></dd>`;
  }
  return `<dd class="multi-versions" data-card-platform-version><bdi dir="ltr" class="mono">—</bdi></dd>`;
}

function cardDownloadControl(app, name, selectedPlatform = 'all') {
  if (selectedPlatform !== 'all') {
    const variant = appPlatforms(app).includes(selectedPlatform)
      ? (app.platforms?.find((item) => item.platform === selectedPlatform) ?? app)
      : null;
    if (!variant) return '';
    if (app.comingSoon) {
      return downloadControl(
        { ...variant, name, comingSoon: true },
        { unavailableTitle: t('card.comingSoonTitle', { name }) },
      );
    }
    if (app.demo) return downloadControl({ ...variant, name, demo: true }, { label: t('card.download') });
    return downloadControl({ ...variant, name }, { label: t('card.download') });
  }

  if (!isMultiPlatformApp(app)) {
    if (app.comingSoon) {
      return downloadControl(
        { ...app, name },
        { unavailableTitle: t('card.comingSoonTitle', { name }) },
      );
    }
    return downloadControl(app);
  }

  if (app.platforms.length === 1) {
    const variant = app.platforms[0];
    if (app.comingSoon) {
      return downloadControl(
        { ...variant, name, comingSoon: true },
        { unavailableTitle: t('card.comingSoonTitle', { name }) },
      );
    }
    if (app.demo) return downloadControl({ ...variant, name });
    return downloadControl({ ...variant, name });
  }

  if (app.platforms.length > 1) {
    const downloadable = app.platforms.filter((variant) => variant.downloadable);
    if (downloadable.length === 1 && !app.demo && !app.comingSoon) {
      const variant = downloadable[0];
      return downloadControl(variant, {
        ariaLabel: t('card.downloadAria', {
          name,
          version: variant.version,
          platform: t(`platform.${variant.platform}`),
        }),
      });
    }
  }
  const options = app.platforms
    .map((variant) => {
      const variantJson = escapeHtml(JSON.stringify(variant));
      return `<option value="${escapeHtml(variant.platform)}" data-variant="${variantJson}">${escapeHtml(t(`platform.${variant.platform}`))}</option>`;
    })
    .join('');
  return `<div class="multi-download-control" data-multi-download>
    <select class="platform-select" data-card-platform-select aria-label="${escapeHtml(t('card.choosePlatformAria', { name }))}">
      <option value="">${escapeHtml(t('card.choosePlatform'))}</option>
      ${options}
    </select>
    <span data-card-download-slot>
      <button type="button" class="btn btn-primary btn-download" disabled aria-disabled="true">${ICONS.download}<span>${escapeHtml(t('card.choosePlatform'))}</span></button>
    </span>
  </div>`;
}

export function initPlatformSelection() {
  document.addEventListener('change', (event) => {
    const select = event.target.closest('[data-card-platform-select]');
    if (!select) return;
    const card = select.closest('.app-card');
    if (!card) return;

    const option = select.options[select.selectedIndex];
    const appName = card.querySelector('.app-name')?.textContent?.trim() ?? '';
    const slot = card.querySelector('[data-card-download-slot]');
    const version = card.querySelector('[data-card-platform-version]');
    const size = card.querySelector('[data-card-platform-size]');
    const fileName = card.querySelector('[data-card-platform-file]');

    if (!option?.value) {
      if (slot) slot.innerHTML = `<button type="button" class="btn btn-primary btn-download" disabled aria-disabled="true">${ICONS.download}<span>${escapeHtml(t('card.choosePlatform'))}</span></button>`;
      if (version) version.innerHTML = '<bdi dir="ltr" class="mono">—</bdi>';
      if (size) size.textContent = '—';
      const release = card.querySelector('[data-card-platform-release]');
      if (release) {
        release.removeAttribute('datetime');
        release.textContent = '—';
      }
      if (fileName) fileName.hidden = true;
      return;
    }

    let variant;
    try {
      variant = JSON.parse(option.dataset.variant || '{}');
    } catch {
      return;
    }
    const platformLabel = t(`platform.${variant.platform}`);
    if (slot) {
      slot.innerHTML = downloadControl({ ...variant, name: appName }, {
        label: platformLabel,
        ariaLabel: t('card.downloadAria', {
          name: appName,
          version: variant.version,
          platform: platformLabel,
        }),
      });
    }
    if (version) version.innerHTML = `<bdi dir="ltr" class="mono">v${escapeHtml(variant.version)}</bdi>`;
    if (size) size.textContent = variant.fileSize;
    const release = card.querySelector('[data-card-platform-release]');
    if (release) {
      release.setAttribute('datetime', variant.releaseDate);
      release.textContent = formatDate(variant.releaseDate);
    }
    if (fileName) {
      fileName.hidden = false;
      fileName.querySelector('[data-card-file-name]').textContent = variant.fileName;
    }
  });
}

export function appCard(app, selectedPlatform = 'all') {
  const content = getAppContent(app);
  const multi = isMultiPlatformApp(app);
  const platforms = appPlatforms(app);
  const url = appUrl(app);
  const selectedVariant =
    selectedPlatform !== 'all'
      ? (app.platforms?.find((variant) => variant.platform === selectedPlatform)
        ?? (app.platform === selectedPlatform ? app : null))
      : null;
  const dateLabel = formatDate(selectedVariant?.releaseDate ?? app.releaseDate);
  const fileSize = selectedVariant?.fileSize ?? app.fileSize;
  const fileName = selectedVariant?.fileName ?? app.fileName;
  const dynamicMeta = selectedPlatform !== 'all' && selectedVariant;
  const detailsAria = escapeHtml(t('card.detailsAria', { name: content.name }));

  return `<article class="app-card${multi ? ' is-multi' : ''}" data-platform="${escapeHtml(platforms.join(' '))}">
    <div class="app-card-top">
      <img class="app-icon" src="${escapeHtml(app.icon)}" alt="" width="56" height="56" loading="lazy" decoding="async">
      <div class="app-badges">
        ${platformBadges(app)}
        ${app.comingSoon ? `<span class="coming-soon-badge">${escapeHtml(t('card.comingSoon'))}</span>` : ''}
        ${app.demo ? sampleBadge() : ''}
      </div>
    </div>
    <div class="app-card-body">
      <h3 class="app-name"><a class="app-title-link" href="${escapeHtml(url)}" dir="auto" aria-label="${detailsAria}">${escapeHtml(content.name)}</a></h3>
      <p class="app-desc" dir="auto">${escapeHtml(content.description)}</p>
      ${app.comingSoon ? `<p class="coming-soon-note" dir="auto">${escapeHtml(t('card.comingSoonNote', { name: content.name }))}</p>` : ''}
    </div>
    <dl class="app-meta">
      <div class="app-meta-item app-meta-versions">
        <dt>${escapeHtml(t('card.version'))}</dt>
        ${cardVersionMarkup(app, selectedPlatform)}
      </div>
      <div class="app-meta-item">
        <dt>${escapeHtml(t('card.updated'))}</dt>
        <dd><time datetime="${escapeHtml(selectedVariant?.releaseDate ?? app.releaseDate)}" ${dynamicMeta ? 'data-card-platform-release' : ''}>${escapeHtml(selectedVariant ? dateLabel : (multi && app.platforms.length > 1 ? '—' : dateLabel))}</time></dd>
      </div>
      <div class="app-meta-item">
        <dt>${escapeHtml(t('card.size'))}</dt>
        <dd><bdi dir="ltr" ${dynamicMeta ? 'data-card-platform-size' : ''}>${escapeHtml(selectedVariant ? fileSize : (multi && app.platforms.length > 1 ? '—' : app.fileSize))}</bdi></dd>
      </div>
      <div class="app-meta-item app-meta-file" data-card-platform-file ${dynamicMeta ? '' : 'hidden'}>
        <dt>${escapeHtml(t('details.file'))}</dt>
        <dd><bdi dir="ltr" data-card-file-name>${escapeHtml(dynamicMeta ? fileName : '')}</bdi></dd>
      </div>
    </dl>
    <div class="app-card-actions">
      ${cardDownloadControl(app, content.name, selectedPlatform)}
      <button type="button" class="btn btn-quiet btn-share" data-share-id="${escapeHtml(app.id)}" aria-label="${escapeHtml(t('card.shareAria', { name: content.name }))}">${ICONS.share}</button>
      <a class="btn btn-quiet" href="${escapeHtml(url)}" aria-label="${detailsAria}">
        <span>${escapeHtml(t('card.details'))}</span>${ICONS.arrowRight}
      </a>
    </div>
  </article>`;
}
