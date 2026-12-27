import { applyTranslations, t } from './i18n.js';
import { escapeHtml, formatDate, getAppById, loadCatalog } from './store.js';
import {
  ICONS,
  appCard,
  downloadControl,
  initDownloadFeedback,
  platformBadge,
  platformIcon,
  sampleBadge,
} from './ui.js';

const root = document.getElementById('detail-root');

function setDocumentMeta(titleName, description) {
  document.title = t('details.metaTitle', { name: titleName });
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute('content', description);
}

function renderLoading() {
  root.setAttribute('aria-busy', 'true');
  root.innerHTML = `<div class="release-skeleton" aria-hidden="true">
      <div class="release-skeleton-copy">
        <div class="skeleton skeleton-icon xl"></div>
        <div class="skeleton skeleton-line" style="width: 36%; height: 4rem"></div>
        <div class="skeleton skeleton-line" style="width: 88%"></div>
        <div class="skeleton skeleton-line" style="width: 64%"></div>
      </div>
      <div class="skeleton skeleton-download"></div>
    </div>
    <p class="sr-only">${escapeHtml(t('details.loading'))}</p>`;
}

function downloadPanel(app) {
  const demoCallout = app.demo
    ? `<div class="download-callout">
        <strong>${escapeHtml(t('details.demoTitle'))}</strong>
        <p>${escapeHtml(t('details.demoBody'))}</p>
      </div>`
    : '';
  const invalidCallout =
    !app.demo && !app.downloadable
      ? `<div class="download-callout is-error">
          <strong>${escapeHtml(t('card.unavailable'))}</strong>
          <p>${escapeHtml(t('card.unavailableTitle'))}</p>
        </div>`
      : '';

  return `<aside class="download-card${app.demo ? ' is-demo' : ''}" aria-labelledby="download-title">
    <div class="download-card-head">
      <div>
        <p class="download-eyebrow">${ICONS.cloudDownload}<span id="download-title">${escapeHtml(t('details.downloadTitle'))}</span></p>
        <p class="download-sub">${escapeHtml(t('details.downloadSubtitle'))}</p>
      </div>
      <span class="download-platform platform-${escapeHtml(app.platform)}">${platformIcon(app.platform)}</span>
    </div>

    <div class="download-file">
      <div class="download-file-text">
        <span class="download-file-label">${escapeHtml(t('details.file'))}</span>
        <span class="download-file-name mono" title="${escapeHtml(app.fileName)}">${escapeHtml(app.fileName)}</span>
      </div>
      <span class="format-pill">${escapeHtml(app.formatLabel)}</span>
    </div>

    ${downloadControl(app, {
      label: t('details.downloadVersion', { version: app.version }),
      ariaLabel: t('details.downloadAria', {
        name: app.name,
        version: app.version,
        platform: t(`platform.${app.platform}`),
      }),
      className: 'btn btn-primary btn-large btn-download btn-block',
    })}

    <p class="download-note">${ICONS.shieldCheck}<span>${escapeHtml(t('details.directNote'))}</span></p>
    ${demoCallout}
    ${invalidCallout}
  </aside>`;
}

function relatedSection(app, apps) {
  const platformLabel = t(`platform.${app.platform}`);
  const related = apps
    .filter((item) => item.platform === app.platform && item.id !== app.id)
    .slice(0, 3);

  if (!related.length) return '';

  return `<section class="related" aria-labelledby="related-title">
    <div class="related-head">
      <div>
        <p class="eyebrow">${escapeHtml(t('details.relatedEyebrow'))}</p>
        <h2 id="related-title">${escapeHtml(t('details.relatedTitle', { platform: platformLabel }))}</h2>
      </div>
      <a class="text-link" href="index.html#apps">
        <span>${escapeHtml(t('details.viewAll'))}</span>${ICONS.arrowRight}
      </a>
    </div>
    <div class="app-grid related-grid">${related.map(appCard).join('')}</div>
  </section>`;
}

function renderApp(app, apps) {
  const dateLabel = formatDate(app.releaseDate);

  root.innerHTML = `<article class="release">
    <header class="release-hero">
      <div class="release-intro">
        <div class="release-identity">
          <img class="release-icon" src="${escapeHtml(app.icon)}" alt="" width="88" height="88">
          <div class="release-badges">
            ${platformBadge(app.platform)}
            ${app.demo ? sampleBadge() : ''}
          </div>
        </div>

        <h1 class="release-title">${escapeHtml(app.name)}</h1>
        <p class="release-lead">${escapeHtml(app.description)}</p>

        <dl class="release-facts">
          <div class="fact">
            <dt>${escapeHtml(t('details.factVersion'))}</dt>
            <dd class="mono">v${escapeHtml(app.version)}</dd>
          </div>
          <div class="fact">
            <dt>${escapeHtml(t('details.factUpdated'))}</dt>
            <dd><time datetime="${escapeHtml(app.releaseDate)}">${escapeHtml(dateLabel)}</time></dd>
          </div>
          <div class="fact">
            <dt>${escapeHtml(t('details.factSize'))}</dt>
            <dd>${escapeHtml(app.fileSize)}</dd>
          </div>
          <div class="fact">
            <dt>${escapeHtml(t('details.factFormat'))}</dt>
            <dd>${escapeHtml(app.formatLabel)}</dd>
          </div>
        </dl>
      </div>

      ${downloadPanel(app)}
    </header>

    <section class="release-notes" aria-labelledby="release-notes-title">
      <div class="release-notes-head">
        <div>
          <p class="eyebrow">${escapeHtml(t('details.notesEyebrow'))}</p>
          <h2 id="release-notes-title">${escapeHtml(t('details.whatsNew', { version: app.version }))}</h2>
        </div>
        <p class="release-notes-date">${escapeHtml(t('details.released', { date: dateLabel }))}</p>
      </div>
      <ul class="changelog-list">
        ${app.changelog
          .map(
            (item) =>
              `<li><span class="changelog-check" aria-hidden="true">${ICONS.check}</span><span>${escapeHtml(item)}</span></li>`,
          )
          .join('')}
      </ul>
    </section>

    ${relatedSection(app, apps)}
  </article>`;

  root.setAttribute('aria-busy', 'false');
  setDocumentMeta(
    app.name,
    t('details.metaDescription', {
      name: app.name,
      version: app.version,
      platform: t(`platform.${app.platform}`),
      description: app.description,
    }),
  );
}

function renderNotFound() {
  root.innerHTML = `<section class="state-panel state-panel-page">
    <p class="eyebrow">${escapeHtml(t('details.notFoundEyebrow'))}</p>
    <h1>${escapeHtml(t('details.notFoundTitle'))}</h1>
    <p>${escapeHtml(t('details.notFoundBody'))}</p>
    <a class="btn btn-primary btn-large" href="index.html#apps">
      ${ICONS.arrowLeft}<span>${escapeHtml(t('details.notFoundAction'))}</span>
    </a>
  </section>`;
  root.setAttribute('aria-busy', 'false');
  setDocumentMeta(t('details.notFoundTitle'), t('details.notFoundBody'));
}

function renderError(error) {
  root.innerHTML = `<section class="state-panel state-panel-page state-panel-error" role="alert">
    <div class="state-icon" aria-hidden="true">${ICONS.refresh}</div>
    <h1>${escapeHtml(t('details.errorTitle'))}</h1>
    <p>${escapeHtml(t('catalog.errorBody'))}</p>
    <div class="state-actions">
      <button type="button" class="btn btn-primary" data-action="retry-load">
        ${ICONS.refresh}<span>${escapeHtml(t('catalog.retry'))}</span>
      </button>
      <a class="btn btn-ghost" href="index.html#apps">
        ${ICONS.arrowLeft}<span>${escapeHtml(t('details.notFoundAction'))}</span>
      </a>
    </div>
    ${error?.message ? `<p class="state-detail">${escapeHtml(error.message)}</p>` : ''}
  </section>`;
  root.setAttribute('aria-busy', 'false');
  setDocumentMeta(t('details.errorTitle'), t('catalog.errorBody'));
}

async function load() {
  renderLoading();
  const id = new URLSearchParams(window.location.search).get('id')?.trim();
  if (!id) {
    renderNotFound();
    return;
  }

  try {
    const { apps } = await loadCatalog();
    const app = getAppById(apps, id);
    if (!app) {
      renderNotFound();
      return;
    }
    renderApp(app, apps);
  } catch (error) {
    console.error('[Mohamed Software Hub] Failed to load release:', error);
    renderError(error);
  }
}

root.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry-load"]')) load();
});

applyTranslations();
initDownloadFeedback();
load();
