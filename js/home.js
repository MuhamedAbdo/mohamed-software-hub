import { initI18n, t, appsWord } from './i18n.js';
import {
  appPlatforms,
  appUrl,
  catalogErrorMessage,
  escapeHtml,
  filterApps,
  formatDate,
  getAppContent,
  getPlatformCounts,
  isMultiPlatformApp,
  loadCatalog,
} from './store.js';
import { ICONS, appCard, initDownloadFeedback, initPlatformSelection, platformBadges, shareApp } from './ui.js';

const state = {
  apps: [],
  meta: { demo: false },
  platform: 'all',
  query: '',
  status: 'loading',
  error: null,
};

document.addEventListener('click', async (event) => {
  const btn = event.target.closest('[data-share-id]');
  if (!btn) return;
  event.preventDefault();
  event.stopPropagation();
  const app = state.apps.find((item) => item.id === btn.dataset.shareId);
  if (app) await shareApp(app);
});

const els = {
  search: document.getElementById('app-search'),
  searchField: document.getElementById('search-field'),
  searchClear: document.getElementById('search-clear'),
  filters: document.getElementById('platform-filter'),
  filterButtons: [...document.querySelectorAll('.filter-btn')],
  filterCounts: [...document.querySelectorAll('.filter-count')],
  resultCount: document.getElementById('result-count'),
  region: document.getElementById('catalog-region'),
  demoNotice: document.getElementById('demo-notice'),
  footerDemo: document.getElementById('footer-demo'),
  latest: document.getElementById('latest-release-body'),
  statApps: document.getElementById('stat-apps'),
  statPlatforms: document.getElementById('stat-platforms'),
};

function promptMarkup() {
  return `<div class="console-prompt" dir="ltr"><span class="prompt-symbol" aria-hidden="true">$</span><span>${escapeHtml(t('hero.consoleCommand'))}</span><span class="prompt-caret" aria-hidden="true"></span></div>`;
}

function skeletonGrid(count = 6) {
  return `<div class="app-grid" aria-hidden="true">${'<div class="skeleton skeleton-card"></div>'.repeat(count)}</div>`;
}

function renderLatestSkeleton() {
  els.latest.innerHTML = `${promptMarkup()}
    <div class="latest-skeleton" aria-hidden="true">
      <div class="skeleton skeleton-icon"></div>
      <div class="skeleton-lines">
        <div class="skeleton skeleton-line" style="width: 42%"></div>
        <div class="skeleton skeleton-line" style="width: 72%"></div>
        <div class="skeleton skeleton-line" style="width: 56%"></div>
      </div>
    </div>`;
}

function renderLatestMessage(title) {
  els.latest.innerHTML = `${promptMarkup()}
    <div class="console-message">
      <p>${escapeHtml(title)}</p>
      <a class="latest-cta" href="#apps"><span>${escapeHtml(t('nav.browse'))}</span>${ICONS.arrowDown}</a>
    </div>`;
}

function renderLatest(app) {
  const content = getAppContent(app);
  const multi = isMultiPlatformApp(app);
  const url = appUrl(app);
  const dateLabel = formatDate(app.releaseDate);
  const versionChips = multi
    ? app.platforms
        .map(
          (variant) =>
            `<span class="meta-chip"><span dir="auto">${escapeHtml(t(`platform.${variant.platform}`))}</span> <bdi dir="ltr" class="mono">v${escapeHtml(variant.version)}</bdi></span>`,
        )
        .join('')
    : `<span class="meta-chip"><bdi dir="ltr" class="mono">v${escapeHtml(app.version)}</bdi></span>`;
  const sourceLabel = multi ? t('hero.consoleMetaMulti') : t('hero.consoleMeta');
  els.latest.innerHTML = `${promptMarkup()}
    <a class="latest-card" href="${escapeHtml(url)}" aria-label="${escapeHtml(t('card.detailsAria', { name: content.name }))}">
      <div class="latest-card-top">
        <div class="latest-heading">
          <img class="latest-icon" src="${escapeHtml(app.icon)}" alt="" width="56" height="56">
          <div>
            <p class="latest-label"><span class="live-dot" aria-hidden="true"></span>${escapeHtml(t('hero.latestBadge'))}${app.demo ? ` · ${escapeHtml(t('card.sample'))}` : ''}</p>
            <h2 class="latest-name" dir="auto">${escapeHtml(content.name)}</h2>
          </div>
        </div>
        <div class="latest-badges">${platformBadges(app)}</div>
      </div>
      <p class="latest-desc" dir="auto">${escapeHtml(content.description)}</p>
      <div class="latest-meta">
        ${versionChips}
        <span class="meta-chip"><time datetime="${escapeHtml(app.releaseDate)}">${escapeHtml(dateLabel)}</time></span>
        <span class="meta-chip"><bdi dir="ltr">${escapeHtml(app.formatLabel)} · ${escapeHtml(app.fileSize)}</bdi></span>
      </div>
      <div class="latest-footer">
        <span class="latest-source">${ICONS.cloudDownload}<span>${escapeHtml(sourceLabel)}</span></span>
        <span class="latest-cta"><span>${escapeHtml(t('hero.viewRelease'))}</span>${ICONS.arrowRight}</span>
      </div>
    </a>`;
}

function statePanel({ icon, title, body, action = '', detail = '', isError = false }) {
  return `<div class="state-panel${isError ? ' state-panel-error' : ''}"${isError ? ' role="alert"' : ''}>
    <div class="state-icon" aria-hidden="true">${icon}</div>
    <h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml(body)}</p>
    ${action}
    ${detail ? `<p class="state-detail">${escapeHtml(detail)}</p>` : ''}
  </div>`;
}

function renderCatalogError(error) {
  state.status = 'error';
  state.apps = [];
  els.resultCount.textContent = '';
  els.filterCounts.forEach((el) => {
    el.textContent = '—';
  });
  els.region.innerHTML = statePanel({
    icon: ICONS.refresh,
    title: t('catalog.errorTitle'),
    body: t('catalog.errorBody'),
    action: `<button type="button" class="btn btn-primary" data-action="retry-load">${ICONS.refresh}<span>${escapeHtml(t('catalog.retry'))}</span></button>`,
    detail: catalogErrorMessage(error),
    isError: true,
  });
  els.region.setAttribute('aria-busy', 'false');
}

function renderCatalog() {
  if (state.status !== 'ready') return;

  const total = state.apps.length;
  const counts = getPlatformCounts(state.apps);
  els.filterCounts.forEach((el) => {
    el.textContent = String(counts[el.dataset.count] ?? 0);
  });

  if (!total) {
    els.resultCount.textContent = t('catalog.resultCount', {
      shown: 0,
      total: 0,
      word: appsWord(0),
    });
    els.region.innerHTML = statePanel({
      icon: ICONS.grid,
      title: t('catalog.noAppsTitle'),
      body: t('catalog.noAppsBody'),
    });
    els.region.setAttribute('aria-busy', 'false');
    return;
  }

  const visible = filterApps(state.apps, { platform: state.platform, query: state.query });
  els.resultCount.textContent = t('catalog.resultCount', {
    shown: visible.length,
    total,
    word: appsWord(total),
  });

  if (!visible.length) {
    els.region.innerHTML = statePanel({
      icon: ICONS.search,
      title: t('catalog.emptyTitle'),
      body: t('catalog.emptyBody'),
      action: `<button type="button" class="btn btn-primary" data-action="reset-filters">${ICONS.close}<span>${escapeHtml(t('catalog.emptyAction'))}</span></button>`,
    });
  } else {
    els.region.innerHTML = `<div class="app-grid">${visible.map((app) => appCard(app, state.platform)).join('')}</div>`;
  }

  els.region.setAttribute('aria-busy', 'false');
}

function setLoadingState() {
  state.status = 'loading';
  els.region.setAttribute('aria-busy', 'true');
  els.resultCount.textContent = t('catalog.loading');
  els.region.innerHTML = skeletonGrid(6);
  els.filterCounts.forEach((el) => {
    el.textContent = '—';
  });
  els.statApps.textContent = '—';
  els.statPlatforms.textContent = '—';
  els.demoNotice.hidden = true;
  els.footerDemo.hidden = true;
  renderLatestSkeleton();
}

async function load() {
  setLoadingState();
  try {
    const catalog = await loadCatalog();
    state.apps = catalog.apps;
    state.meta = catalog.meta;
    state.status = 'ready';
    state.error = null;

    els.demoNotice.hidden = !catalog.meta.demo;
    els.footerDemo.hidden = !catalog.meta.demo;
    els.statApps.textContent = String(catalog.apps.length);
    els.statPlatforms.textContent = String(
      new Set(catalog.apps.flatMap((app) => appPlatforms(app))).size,
    );

    if (catalog.apps.length) {
      renderLatest(catalog.apps[0]);
    } else {
      renderLatestMessage(t('catalog.noAppsTitle'));
    }
    renderCatalog();
  } catch (error) {
    console.error('[Madar] Failed to load catalog:', error);
    state.error = error;
    renderLatestMessage(t('catalog.errorTitle'));
    renderCatalogError(error);
  }
}

function handleLocaleChange() {
  if (state.status === 'ready') {
    if (state.apps.length) {
      renderLatest(state.apps[0]);
    } else {
      renderLatestMessage(t('catalog.noAppsTitle'));
    }
    renderCatalog();
    return;
  }
  if (state.status === 'error') {
    renderLatestMessage(t('catalog.errorTitle'));
    renderCatalogError(state.error);
    return;
  }
  setLoadingState();
}

function updateSearchUi() {
  const hasValue = els.search.value.length > 0;
  els.searchClear.hidden = !hasValue;
  els.searchField.classList.toggle('has-value', hasValue);
}

function applyFilters() {
  state.query = els.search.value;
  updateSearchUi();
  renderCatalog();
}

function clearSearch({ focus = true } = {}) {
  els.search.value = '';
  applyFilters();
  if (focus) els.search.focus();
}

function setPlatform(platform) {
  state.platform = platform;
  els.filterButtons.forEach((button) => {
    const active = button.dataset.platform === platform;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderCatalog();
}

function resetFilters() {
  els.search.value = '';
  state.query = '';
  updateSearchUi();
  setPlatform('all');
  els.search.focus();
}

function bindEvents() {
  els.search.addEventListener('input', applyFilters);

  els.search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && els.search.value) {
      event.preventDefault();
      clearSearch();
    }
  });

  els.searchClear.addEventListener('click', () => clearSearch());

  els.filters.addEventListener('click', (event) => {
    const button = event.target.closest('.filter-btn');
    if (!button) return;
    setPlatform(button.dataset.platform);
  });

  els.region.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    if (actionEl.dataset.action === 'reset-filters') resetFilters();
    if (actionEl.dataset.action === 'retry-load') load();
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) {
      return;
    }
    event.preventDefault();
    els.search.focus();
    els.search.select();
  });
}

initI18n();
initPlatformSelection();
initDownloadFeedback();
bindEvents();
window.addEventListener('localechange', handleLocaleChange);
load();
