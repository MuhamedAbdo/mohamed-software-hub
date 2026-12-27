import { t } from './i18n.js';
import { appUrl, escapeHtml, formatDate } from './store.js';

const svg = (paths) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const ICONS = {
  download: svg('<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  arrowRight: svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
  arrowLeft: svg('<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>'),
  arrowDown: svg('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  refresh: svg('<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 5v6h-6"/>'),
  cloudDownload: svg('<path d="M7 18a5 5 0 0 1-.8-9.9A6.5 6.5 0 0 1 18.7 9.4 4.5 4.5 0 0 1 18 18"/><path d="M12 12v7"/><path d="m9 16.2 3 3 3-3"/>'),
  grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
  bolt: svg('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/>'),
  shieldCheck: svg('<path d="M12 3 5 6v5.5c0 4.3 2.9 7.7 7 9.5 4.1-1.8 7-5.2 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.3 10"/>'),
};

export function platformIcon(platform, extraClass = '') {
  const classes = ['platform-icon', extraClass].filter(Boolean).join(' ');
  return `<img class="${classes}" src="assets/icons/platform-${escapeHtml(platform)}.svg" alt="" width="18" height="18" aria-hidden="true">`;
}

export function platformBadge(platform) {
  return `<span class="platform-badge platform-${escapeHtml(platform)}">${platformIcon(platform)}<span>${escapeHtml(t(`platform.${platform}`))}</span></span>`;
}

export function sampleBadge() {
  return `<span class="sample-badge"><span class="sample-badge-dot" aria-hidden="true"></span>${escapeHtml(t('card.sample'))}</span>`;
}

let toastTimer = null;

export function showToast(message, { duration = 5000 } = {}) {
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
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => region.classList.remove('is-visible'), duration);
}

export function downloadControl(app, { label, ariaLabel, className = 'btn btn-primary btn-download' } = {}) {
  const text = escapeHtml(label ?? t('card.download'));
  const aria = escapeHtml(
    ariaLabel ?? t('card.downloadAria', { name: app.name, version: app.version, platform: t(`platform.${app.platform}`) }),
  );

  if (app.demo) {
    return `<button type="button" class="${className}" data-download-demo="${escapeHtml(app.id)}" aria-label="${aria}">${ICONS.download}<span>${text}</span><span class="demo-dot" aria-hidden="true"></span></button>`;
  }

  if (!app.downloadable) {
    return `<button type="button" class="${className}" disabled title="${escapeHtml(t('card.unavailableTitle'))}">${ICONS.download}<span>${escapeHtml(t('card.unavailable'))}</span></button>`;
  }

  return `<a class="${className}" href="${escapeHtml(app.downloadUrl)}" download aria-label="${aria}">${ICONS.download}<span>${text}</span></a>`;
}

export function initDownloadFeedback() {
  document.addEventListener('click', (event) => {
    const demoButton = event.target.closest('[data-download-demo]');
    if (!demoButton) return;
    event.preventDefault();
    showToast(t('toast.demoDownload'));
  });
}

export function appCard(app) {
  const url = appUrl(app);
  const dateLabel = formatDate(app.releaseDate);
  const detailsAria = escapeHtml(t('card.detailsAria', { name: app.name }));

  return `<article class="app-card" data-platform="${escapeHtml(app.platform)}">
    <div class="app-card-top">
      <img class="app-icon" src="${escapeHtml(app.icon)}" alt="" width="56" height="56" loading="lazy" decoding="async">
      <div class="app-badges">
        ${platformBadge(app.platform)}
        ${app.demo ? sampleBadge() : ''}
      </div>
    </div>
    <div class="app-card-body">
      <h3 class="app-name"><a class="app-title-link" href="${escapeHtml(url)}" aria-label="${detailsAria}">${escapeHtml(app.name)}</a></h3>
      <p class="app-desc">${escapeHtml(app.description)}</p>
    </div>
    <dl class="app-meta">
      <div class="app-meta-item">
        <dt>${escapeHtml(t('card.version'))}</dt>
        <dd class="mono">v${escapeHtml(app.version)}</dd>
      </div>
      <div class="app-meta-item">
        <dt>${escapeHtml(t('card.updated'))}</dt>
        <dd><time datetime="${escapeHtml(app.releaseDate)}">${escapeHtml(dateLabel)}</time></dd>
      </div>
      <div class="app-meta-item">
        <dt>${escapeHtml(t('card.size'))}</dt>
        <dd>${escapeHtml(app.fileSize)}</dd>
      </div>
    </dl>
    <div class="app-card-actions">
      ${downloadControl(app)}
      <a class="btn btn-quiet" href="${escapeHtml(url)}" aria-label="${detailsAria}">
        <span>${escapeHtml(t('card.details'))}</span>${ICONS.arrowRight}
      </a>
    </div>
  </article>`;
}
