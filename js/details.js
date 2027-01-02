import { initI18n, t, withLocale, getLocale } from './i18n.js';
import {
  appPlatforms,
  catalogErrorMessage,
  escapeHtml,
  formatDate,
  getAppById,
  getAppContent,
  isMultiPlatformApp,
  isDirectReleaseUrl,
  loadCatalog,
} from './store.js';
import {
  ICONS,
  appCard,
  downloadControl,
  initDownloadFeedback,
  platformBadges,
  platformIcon,
  sampleBadge,
  shareApp,
} from './ui.js';

const root = document.getElementById('detail-root');

const state = {
  status: 'loading',
  apps: [],
  app: null,
  archive: null,
  error: null,
  selectedPlatform: null,
};

function setDocumentMeta(titleName, description, titleOverride = null) {
  const title = titleOverride ?? t('details.metaTitle', { name: titleName });
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription && description) ogDescription.setAttribute('content', description);
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  if (twitterTitle) twitterTitle.setAttribute('content', title);
  const twitterDescription = document.querySelector('meta[name="twitter:description"]');
  if (twitterDescription && description) twitterDescription.setAttribute('content', description);
  const canonical = document.getElementById('canonical-link');
  if (canonical && state.app?.id) {
    canonical.setAttribute('href', `https://mohamed-software-hub.pages.dev/app?id=${encodeURIComponent(state.app.id)}`);
  }
}

function setSchemaJsonLd(app, content) {
  const schemaScript = document.getElementById('schema-json-ld');
  if (!schemaScript || !app) return;

  const platforms = appPlatforms(app);
  const operatingSystems = platforms.map((p) => {
    const osMap = { android: 'Android', windows: 'Windows', linux: 'Linux' };
    return osMap[p] || p;
  });

  const offers = [];
  if (isMultiPlatformApp(app)) {
    app.platforms.forEach((variant) => {
      if (variant.downloadable && variant.downloadUrl) {
        offers.push({
          '@type': 'Offer',
          'url': variant.downloadUrl,
          'availability': app.comingSoon ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
          'price': '0',
          'priceCurrency': 'USD'
        });
      }
    });
  } else if (app.downloadable && app.downloadUrl) {
    offers.push({
      '@type': 'Offer',
      'url': app.downloadUrl,
      'availability': app.comingSoon ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
      'price': '0',
      'priceCurrency': 'USD'
    });
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': content.name,
    'description': content.description,
    'applicationCategory': 'UtilitiesApplication',
    'operatingSystem': operatingSystems.join(', '),
    'offers': offers.length > 0 ? offers : undefined,
    'url': `https://mohamed-software-hub.pages.dev/app?id=${encodeURIComponent(app.id)}`,
    'inLanguage': ['ar', 'en'],
    'releaseNotes': app.changelog && app.changelog.length > 0 ? app.changelog.join('\n') : undefined
  };

  schemaScript.textContent = JSON.stringify(schema, null, 2);
}

function renderLoading() {
  state.status = 'loading';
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
  setDocumentMeta(t('details.loadingName'), t('details.loadingDescription'));
}

function platformDownloadOption(app, variant, content) {
  const platformLabel = t(`platform.${variant.platform}`);
  const optionId = `download-${variant.platform}`;
  const dateLabel = formatDate(variant.releaseDate);
  const comingSoon = app.comingSoon === true;
  const pending = !app.demo && !comingSoon && !variant.downloadable;

  return `<section class="platform-download platform-${escapeHtml(variant.platform)}" data-platform="${escapeHtml(variant.platform)}" aria-labelledby="${optionId}-title">
    <div class="platform-download-head">
      <div class="platform-download-heading">
        <span class="download-platform platform-${escapeHtml(variant.platform)}">${platformIcon(variant.platform)}</span>
        <div>
          <h3 class="platform-download-name" id="${optionId}-title">${escapeHtml(platformLabel)}</h3>
          <p class="platform-download-version mono" dir="ltr"><bdi>v${escapeHtml(variant.version)}</bdi></p>
        </div>
      </div>
      <span class="format-pill" dir="ltr">${escapeHtml(variant.formatLabel)}</span>
    </div>

    <dl class="platform-download-meta">
      <div>
        <dt>${escapeHtml(t('card.updated'))}</dt>
        <dd><time datetime="${escapeHtml(variant.releaseDate)}">${escapeHtml(dateLabel)}</time></dd>
      </div>
      <div>
        <dt>${escapeHtml(t('card.size'))}</dt>
        <dd><bdi dir="ltr">${escapeHtml(variant.fileSize)}</bdi></dd>
      </div>
    </dl>

    <div class="download-file">
      <div class="download-file-text">
        <span class="download-file-label">${escapeHtml(t('details.file'))}</span>
        <span class="download-file-name mono" title="${escapeHtml(variant.fileName)}" dir="ltr"><bdi>${escapeHtml(variant.fileName)}</bdi></span>
      </div>
    </div>

    ${downloadControl({ ...variant, name: content.name, comingSoon }, {
      label: t('details.downloadFormat', { format: variant.formatLabel }),
      ariaLabel: t('details.downloadAria', {
        name: content.name,
        version: variant.version,
        platform: platformLabel,
      }),
      className: 'btn btn-primary btn-download btn-block',
      unavailableTitle: comingSoon
        ? t('card.comingSoonTitle', { name: content.name })
        : t('details.downloadPendingTitle'),
    })}
    ${comingSoon ? '' : pending ? `<div class="download-callout">
        <strong>${escapeHtml(t('details.downloadPendingTitle'))}</strong>
        <p>${escapeHtml(t('details.downloadPendingBody'))}</p>
      </div>` : ''}
  </section>`;
}

function multiDownloadPanel(app) {
  const content = getAppContent(app);
  if (app.platforms.length === 1) {
    const variant = app.platforms[0];
    return `<aside class="download-card is-multi" id="downloads" aria-labelledby="download-title">
      ${platformDownloadOption(app, variant, content)}
    </aside>`;
  }
  const comingSoon = app.comingSoon === true;
  const anyDownloadable = !comingSoon && app.platforms.some((variant) => variant.downloadable);
  const selected = state.selectedPlatform;
  const platformOptions = app.platforms
    .map((variant) => `<option value="${escapeHtml(variant.platform)}"${selected === variant.platform ? ' selected' : ''}>${escapeHtml(t(`platform.${variant.platform}`))}</option>`)
    .join('');

  return `<aside class="download-card is-multi${comingSoon ? ' is-coming-soon' : ''}" id="downloads" aria-labelledby="download-title">
    <div class="download-card-head">
      <div>
        <p class="download-eyebrow">${ICONS.cloudDownload}<span id="download-title">${escapeHtml(t('details.downloadTitleMulti'))}</span></p>
        <p class="download-sub">${escapeHtml(t(comingSoon ? 'details.downloadSubtitleComingSoon' : 'details.downloadSubtitleMulti'))}</p>
      </div>
      <select class="platform-select detail-platform-select" data-detail-platform-select aria-label="${escapeHtml(t('card.choosePlatformAria', { name: content.name }))}">
        <option value=""${!selected ? ' selected' : ''}>${escapeHtml(t('card.choosePlatform'))}</option>
        ${platformOptions}
      </select>
    </div>
    ${comingSoon ? `<div class="download-callout is-coming-soon">
        <strong>${escapeHtml(t('details.comingSoonTitle'))}</strong>
        <p>${escapeHtml(t('details.comingSoonBody', { name: content.name }))}</p>
      </div>` : ''}
    <div class="download-options">
      ${app.platforms.map((variant) => platformDownloadOption(app, variant, content)).map((markup, index) =>
        selected === app.platforms[index].platform ? markup : markup.replace('<section ', '<section hidden ').replace(' data-platform=', ' data-platform='),
      ).join('')}
    </div>
    ${anyDownloadable ? `<p class="download-note">${ICONS.shieldCheck}<span>${escapeHtml(t('details.directNote'))}</span></p>` : ''}
  </aside>`;
}

function downloadPanel(app) {
  if (isMultiPlatformApp(app)) return multiDownloadPanel(app);

  const content = getAppContent(app);
  const comingSoon = app.comingSoon === true;
  const demoCallout = app.demo
    ? `<div class="download-callout">
        <strong>${escapeHtml(t('details.demoTitle'))}</strong>
        <p>${escapeHtml(t('details.demoBody'))}</p>
      </div>`
    : '';
  const comingSoonCallout = comingSoon
    ? `<div class="download-callout is-coming-soon">
        <strong>${escapeHtml(t('details.comingSoonTitle'))}</strong>
        <p>${escapeHtml(t('details.comingSoonBody', { name: content.name }))}</p>
      </div>`
    : '';
  const invalidCallout =
    !comingSoon && !app.demo && !app.downloadable
      ? `<div class="download-callout is-error">
          <strong>${escapeHtml(t('card.unavailable'))}</strong>
          <p>${escapeHtml(t('card.unavailableTitle'))}</p>
        </div>`
      : '';

  return `<aside class="download-card${app.demo ? ' is-demo' : ''}${comingSoon ? ' is-coming-soon' : ''}" aria-labelledby="download-title">
    <div class="download-card-head">
      <div>
        <p class="download-eyebrow">${ICONS.cloudDownload}<span id="download-title">${escapeHtml(t('details.downloadTitle'))}</span></p>
        <p class="download-sub">${escapeHtml(t(comingSoon ? 'details.downloadSubtitleComingSoon' : 'details.downloadSubtitle'))}</p>
      </div>
      <span class="download-platform platform-${escapeHtml(app.platform)}">${platformIcon(app.platform)}</span>
    </div>

    <div class="download-file">
      <div class="download-file-text">
        <span class="download-file-label">${escapeHtml(t('details.file'))}</span>
        <span class="download-file-name mono" title="${escapeHtml(app.fileName)}" dir="ltr"><bdi>${escapeHtml(app.fileName)}</bdi></span>
      </div>
      <span class="format-pill" dir="ltr">${escapeHtml(app.formatLabel)}</span>
    </div>

    ${downloadControl({ ...app, name: content.name, comingSoon }, {
      label: t('details.downloadVersion', { version: app.version }),
      ariaLabel: t('details.downloadAria', {
        name: content.name,
        version: app.version,
        platform: t(`platform.${app.platform}`),
      }),
      className: 'btn btn-primary btn-large btn-download btn-block',
      unavailableTitle: comingSoon
        ? t('card.comingSoonTitle', { name: content.name })
        : undefined,
    })}

    ${comingSoon ? comingSoonCallout : `<p class="download-note">${ICONS.shieldCheck}<span>${escapeHtml(t('details.directNote'))}</span></p>`}
    ${comingSoon ? '' : demoCallout}
    ${invalidCallout}
  </aside>`;
}

function multiContentSections(app, content) {
  const sections = [];
  const platforms = appPlatforms(app);

  if (content.highlights.length) {
    sections.push(`<section class="release-notes" aria-labelledby="highlights-title">
      <div class="release-notes-head">
        <div>
          <p class="eyebrow">${escapeHtml(t('details.highlightsEyebrow'))}</p>
          <h2 id="highlights-title">${escapeHtml(t('details.highlightsTitle'))}</h2>
        </div>
      </div>
      <ul class="changelog-list">
        ${content.highlights
          .map(
            (item) =>
              `<li><span class="changelog-check" aria-hidden="true">${ICONS.check}</span><span dir="auto">${escapeHtml(item)}</span></li>`,
          )
          .join('')}
      </ul>
    </section>`);
  }

  const notedPlatforms = platforms.filter((platform) => content.platformNotes[platform]);
  if (notedPlatforms.length) {
    sections.push(`<section class="release-notes" aria-labelledby="platform-notes-title">
      <div class="release-notes-head">
        <div>
          <p class="eyebrow">${escapeHtml(t('details.platformCompareEyebrow'))}</p>
          <h2 id="platform-notes-title">${escapeHtml(t('details.platformCompareTitle'))}</h2>
        </div>
      </div>
      <div class="platform-notes-grid">
        ${notedPlatforms
          .map(
            (platform) => `<article class="platform-note platform-${escapeHtml(platform)}">
              <h3 class="platform-note-title">${platformIcon(platform)}<span>${escapeHtml(t(`platform.${platform}`))}</span></h3>
              <p dir="auto">${escapeHtml(content.platformNotes[platform])}</p>
            </article>`,
          )
          .join('')}
      </div>
    </section>`);
  }

  if (content.onlineNote) {
    sections.push(`<section class="release-notes" aria-labelledby="online-title">
      <div class="release-notes-head">
        <div>
          <p class="eyebrow">${escapeHtml(t('details.onlineEyebrow'))}</p>
          <h2 id="online-title">${escapeHtml(t('details.onlineTitle'))}</h2>
        </div>
      </div>
      <p class="release-online-note" dir="auto">${escapeHtml(content.onlineNote)}</p>
    </section>`);
  }

  const variantsWithNotes = app.platforms.filter(
    (variant) => Array.isArray(variant.changelog) && variant.changelog.length,
  );
  if (variantsWithNotes.length) {
    sections.push(`<section class="release-notes" aria-labelledby="release-notes-title">
      <div class="release-notes-head">
        <div>
          <p class="eyebrow">${escapeHtml(t('details.notesEyebrow'))}</p>
          <h2 id="release-notes-title">${escapeHtml(t('details.multiNotesTitle'))}</h2>
        </div>
      </div>
      <div class="platform-changelogs">
        ${variantsWithNotes
          .map(
            (variant) => `<div class="platform-changelog">
              <h3 class="platform-changelog-title">${escapeHtml(t(`platform.${variant.platform}`))} · <bdi dir="ltr">v${escapeHtml(variant.version)}</bdi></h3>
              <ul class="changelog-list">
                ${variant.changelog
                  .map(
                    (item) =>
                      `<li><span class="changelog-check" aria-hidden="true">${ICONS.check}</span><span dir="auto">${escapeHtml(item)}</span></li>`,
                  )
                  .join('')}
              </ul>
            </div>`,
          )
          .join('')}
      </div>
    </section>`);
  }

  return sections.join('');
}

async function loadReleaseArchive() {
  try {
    const response = await fetch('data/releases.json', { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.apps)) return null;
    return payload;
  } catch (error) {
    console.warn('[Madar] Previous releases could not be loaded:', error);
    return null;
  }
}

function isCurrentArchiveRelease(app, release) {
  if (!release || typeof release !== 'object') return true;

  const currentVersions = new Set();
  if (isMultiPlatformApp(app)) {
    app.platforms.forEach((variant) => {
      if (variant.version) currentVersions.add(String(variant.version).replace(/^v(?=\d)/i, ''));
    });
  } else if (app.version) {
    currentVersions.add(String(app.version).replace(/^v(?=\d)/i, ''));
  }

  const platformVersions = release.platformVersions;
  if (
    typeof platformVersions === 'object' &&
    platformVersions !== null &&
    !Array.isArray(platformVersions)
  ) {
    const archivedVersions = Object.values(platformVersions)
      .filter((version) => typeof version === 'string')
      .map((version) => version.replace(/^v(?=\d)/i, ''));
    if (
      release.releaseDate === app.releaseDate &&
      archivedVersions.length &&
      archivedVersions.every((version) => currentVersions.has(version))
    ) return true;
  }

  if (
    typeof release.name === 'string' &&
    release.releaseDate === app.releaseDate
  ) {
    return [...currentVersions].some((version) =>
      release.name.toLowerCase().includes(`v${version.toLowerCase()}`) ||
      release.name.includes(` ${version}`)
    );
  }

  return false;
}

function releaseArchiveSection(app, archive) {
  if (!archive || !Array.isArray(archive.apps)) return '';

  const entry = archive.apps.find((item) => item?.id === app.id);
  if (!entry || !Array.isArray(entry.releases) || !entry.releases.length) return '';

  const releases = entry.releases
    .filter((release) => release && typeof release === 'object')
    .filter((release) => !isCurrentArchiveRelease(app, release));

  if (!releases.length) return '';

  const releaseCards = releases.map((release) => {
    const name = typeof release.name === 'string' && release.name.trim()
      ? release.name.trim()
      : t('details.archiveVersion');
    const dateLabel = typeof release.releaseDate === 'string' && release.releaseDate
      ? formatDate(release.releaseDate)
      : '';

    const platformVersions = release.platformVersions &&
      typeof release.platformVersions === 'object' &&
      !Array.isArray(release.platformVersions)
      ? ['android', 'windows']
          .filter((platform) =>
            typeof release.platformVersions[platform] === 'string' &&
            release.platformVersions[platform].trim()
          )
          .map((platform) =>
            `<span class="archive-platform-version"><span>${escapeHtml(t(`platform.${platform}`))}</span><bdi dir="ltr" class="mono">v${escapeHtml(release.platformVersions[platform].replace(/^v(?=\d)/i, '').trim())}</bdi></span>`
          )
          .join('')
      : '';

    const assets = Array.isArray(release.assets)
      ? release.assets.filter((asset) =>
          asset &&
          typeof asset === 'object' &&
          typeof asset.downloadUrl === 'string' &&
          isDirectReleaseUrl(asset.downloadUrl)
        )
      : [];

    const assetLinks = assets.map((asset) => {
      const platform = typeof asset.platform === 'string'
        ? asset.platform.toLowerCase()
        : '';
      if (platform !== 'android' && platform !== 'windows' && platform !== 'linux') return '';

      const fileName = typeof asset.fileName === 'string' && asset.fileName.trim()
        ? asset.fileName.trim()
        : t('details.archiveFile');
      const fileSize = typeof asset.fileSize === 'string' && asset.fileSize.trim()
        ? asset.fileSize.trim()
        : '';
      const platformLabel = t(`platform.${platform}`);
      const ariaLabel = t('details.archiveDownloadAria', {
        name,
        platform: platformLabel,
      });

      return `<article class="archive-file archive-${escapeHtml(platform)}">
        <div class="archive-file-info">
          <span class="archive-platform">${platformIcon(platform)}<span>${escapeHtml(platformLabel)}</span></span>
          <span class="archive-file-name mono" dir="ltr" title="${escapeHtml(fileName)}">${escapeHtml(fileName)}</span>
          ${fileSize ? `<span class="archive-file-size">${escapeHtml(fileSize)}</span>` : ''}
        </div>
        <a class="btn btn-primary btn-download archive-download" href="${escapeHtml(asset.downloadUrl)}" download aria-label="${escapeHtml(ariaLabel)}">
          ${ICONS.download}<span>${escapeHtml(t('details.archiveDownload'))}</span>
        </a>
      </article>`;
    }).join('');

    if (!assetLinks) return '';

    return `<article class="archive-release">
      <header class="archive-release-head">
        <div>
          <h3 dir="auto">${escapeHtml(name)}</h3>
          ${dateLabel ? `<p class="archive-release-date">${escapeHtml(t('details.archivePublished', { date: dateLabel }))}</p>` : ''}
        </div>
        ${platformVersions ? `<div class="archive-platform-versions">${platformVersions}</div>` : ''}
      </header>
      <div class="archive-files">${assetLinks}</div>
    </article>`;
  }).join('');

  if (!releaseCards) return '';

  return `<section class="release-notes archive-section" aria-labelledby="archive-title">
    <div class="release-notes-head">
      <div>
        <p class="eyebrow">${escapeHtml(t('details.archiveEyebrow'))}</p>
        <h2 id="archive-title">${escapeHtml(t('details.archiveTitle'))}</h2>
      </div>
    </div>
    <div class="archive-releases">${releaseCards}</div>
  </section>`;
}

function relatedSection(app, apps) {
  const platforms = appPlatforms(app);
  const related = apps
    .filter(
      (item) =>
        item.id !== app.id &&
        appPlatforms(item).some((platform) => platforms.includes(platform)),
    )
    .slice(0, 3);

  if (!related.length) return '';

  const title = isMultiPlatformApp(app)
    ? t('details.relatedTitleMulti')
    : t('details.relatedTitle', { platform: t(`platform.${platforms[0]}`) });

  return `<section class="related" aria-labelledby="related-title">
    <div class="related-head">
      <div>
        <p class="eyebrow">${escapeHtml(t('details.relatedEyebrow'))}</p>
        <h2 id="related-title">${escapeHtml(title)}</h2>
      </div>
      <a class="text-link" href="${escapeHtml(withLocale('index.html#apps'))}">
        <span>${escapeHtml(t('details.viewAll'))}</span>${ICONS.arrowRight}
      </a>
    </div>
    <div class="app-grid related-grid">${related.map((item) => appCard(item)).join('')}</div>
  </section>`;
}

let lightboxOpen = false;
let lightboxTrigger = null;

function galleryAlt(item) {
  const alt = item?.alt ?? {};
  return alt[getLocale()] || alt.ar || alt.en || '';
}

function gallerySection(app) {
  const gallery = app.gallery;
  if (!Array.isArray(gallery) || !gallery.length) return '';

  return `<section class="release-notes gallery-section" aria-labelledby="gallery-title">
    <div class="release-notes-head">
      <div>
        <p class="eyebrow">${escapeHtml(t('details.galleryEyebrow'))}</p>
        <h2 id="gallery-title">${escapeHtml(t('details.galleryTitle'))}</h2>
      </div>
      <p class="gallery-hint">${escapeHtml(t('details.galleryHint'))}</p>
    </div>
    <div class="gallery-grid">
      ${gallery
        .map((item, index) => {
          const alt = galleryAlt(item);
          const ratio = item.width && item.height ? `${item.width} / ${item.height}` : '9 / 19';
          const dims = item.width && item.height ? ` width="${item.width}" height="${item.height}"` : '';
          return `<button type="button" class="gallery-item" style="--gallery-ratio: ${ratio}" data-gallery-index="${index}">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${dims}>
          </button>`;
        })
        .join('')}
    </div>
    <div class="lightbox" data-lightbox hidden>
      <div class="lightbox-backdrop" data-lightbox-close></div>
      <figure class="lightbox-figure">
        <img class="lightbox-image" alt="" decoding="async">
        <figcaption class="lightbox-caption" dir="auto"></figcaption>
      </figure>
      <button type="button" class="lightbox-close" data-lightbox-close>
        <span>${escapeHtml(t('lightbox.close'))}</span>${ICONS.close}
      </button>
    </div>
  </section>`;
}

function openLightbox(index) {
  const item = state.app?.gallery?.[index];
  const box = root.querySelector('.lightbox');
  if (!item || !box) return;

  const image = box.querySelector('.lightbox-image');
  const caption = box.querySelector('.lightbox-caption');
  const alt = galleryAlt(item);

  image.src = item.src;
  image.alt = alt;
  caption.textContent = alt;
  lightboxTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  lightboxOpen = true;
  box.hidden = false;
  document.body.classList.add('lightbox-open');
  box.querySelector('.lightbox-close').focus();
}

function closeLightbox() {
  if (!lightboxOpen) return;
  lightboxOpen = false;
  document.body.classList.remove('lightbox-open');
  const box = root.querySelector('.lightbox');
  if (box) {
    box.hidden = true;
    const image = box.querySelector('.lightbox-image');
    if (image) image.removeAttribute('src');
  }
  if (lightboxTrigger && document.contains(lightboxTrigger)) lightboxTrigger.focus();
  lightboxTrigger = null;
}

function renderApp(app, apps, archive = null) {
  closeLightbox();
  const content = getAppContent(app);
  const multi = isMultiPlatformApp(app);
  const platforms = appPlatforms(app);
  const dateLabel = formatDate(app.releaseDate);

  const facts = multi
    ? `<dl class="release-facts">
        <div class="fact">
          <dt>${escapeHtml(t('details.factPlatforms'))}</dt>
          <dd>${platforms.map((platform) => escapeHtml(t(`platform.${platform}`))).join(' · ')}</dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factUpdated'))}</dt>
          <dd><time datetime="${escapeHtml(app.releaseDate)}">${escapeHtml(dateLabel)}</time></dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factTotalSize'))}</dt>
          <dd><bdi dir="ltr">${escapeHtml(app.fileSize)}</bdi></dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factFormat'))}</dt>
          <dd><bdi dir="ltr">${escapeHtml(app.formatLabel)}</bdi></dd>
        </div>
      </dl>`
    : `<dl class="release-facts">
        <div class="fact">
          <dt>${escapeHtml(t('details.factVersion'))}</dt>
          <dd><bdi dir="ltr" class="mono">v${escapeHtml(app.version)}</bdi></dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factUpdated'))}</dt>
          <dd><time datetime="${escapeHtml(app.releaseDate)}">${escapeHtml(dateLabel)}</time></dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factSize'))}</dt>
          <dd><bdi dir="ltr">${escapeHtml(app.fileSize)}</bdi></dd>
        </div>
        <div class="fact">
          <dt>${escapeHtml(t('details.factFormat'))}</dt>
          <dd><bdi dir="ltr">${escapeHtml(app.formatLabel)}</bdi></dd>
        </div>
      </dl>`;

  const contentSections = multi
    ? multiContentSections(app, content)
    : `<section class="release-notes" aria-labelledby="release-notes-title">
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
                `<li><span class="changelog-check" aria-hidden="true">${ICONS.check}</span><span dir="auto">${escapeHtml(item)}</span></li>`,
            )
            .join('')}
        </ul>
      </section>`;

  root.innerHTML = `<article class="release">
    <header class="release-hero">
      <div class="release-intro">
        <div class="release-identity">
          <img class="release-icon" src="${escapeHtml(app.icon)}" alt="" width="88" height="88">
          <div class="release-badges">
            ${platformBadges(app)}
            ${app.comingSoon ? `<span class="coming-soon-badge">${escapeHtml(t('card.comingSoon'))}</span>` : ''}
            ${app.demo ? sampleBadge() : ''}
          </div>
        </div>

        <h1 class="release-title" dir="auto">${escapeHtml(content.name)}</h1>
        <button type="button" class="btn btn-quiet btn-share" data-share-id="${escapeHtml(app.id)}" aria-label="${escapeHtml(t('card.shareAria', { name: content.name }))}">${ICONS.share}<span>${escapeHtml(t('card.share'))}</span></button>
        <p class="release-lead" dir="auto">${escapeHtml(content.description)}</p>
        ${content.dedication ? `<p class="release-dedication" dir="auto">${escapeHtml(content.dedication)}</p>` : ''}
        ${content.interfaceNote ? `<p class="release-interface-note" dir="auto">${escapeHtml(content.interfaceNote)}</p>` : ''}

        ${facts}
      </div>

      ${downloadPanel(app)}
    </header>

    ${contentSections}

    ${releaseArchiveSection(app, archive)}

    ${gallerySection(app)}

    ${relatedSection(app, apps)}
  </article>`;

  root.setAttribute('aria-busy', 'false');
  const description = multi
    ? t(app.comingSoon ? 'details.metaDescriptionComingSoonMulti' : 'details.metaDescriptionMulti', {
        name: content.name,
        platforms: platforms.map((platform) => t(`platform.${platform}`)).join(' · '),
        description: content.description,
      })
    : t(app.comingSoon ? 'details.metaDescriptionComingSoon' : 'details.metaDescription', {
        name: content.name,
        version: app.version,
        platform: t(`platform.${app.platform}`),
        description: content.description,
      });
  setDocumentMeta(content.name, description);
  setSchemaJsonLd(app, content);
}

function renderNotFound() {
  state.status = 'not-found';
  root.innerHTML = `<section class="state-panel state-panel-page">
    <p class="eyebrow">${escapeHtml(t('details.notFoundEyebrow'))}</p>
    <h1>${escapeHtml(t('details.notFoundTitle'))}</h1>
    <p>${escapeHtml(t('details.notFoundBody'))}</p>
    <a class="btn btn-primary btn-large" href="${escapeHtml(withLocale('index.html#apps'))}">
      ${ICONS.arrowLeft}<span>${escapeHtml(t('details.notFoundAction'))}</span>
    </a>
  </section>`;
  root.setAttribute('aria-busy', 'false');
  setDocumentMeta(
    t('details.notFoundTitle'),
    t('details.notFoundBody'),
    t('details.metaNotFoundTitle'),
  );
  const schemaScript = document.getElementById('schema-json-ld');
  if (schemaScript) schemaScript.textContent = '{}';
}

function renderError(error) {
  state.status = 'error';
  root.innerHTML = `<section class="state-panel state-panel-page state-panel-error" role="alert">
    <div class="state-icon" aria-hidden="true">${ICONS.refresh}</div>
    <h1>${escapeHtml(t('details.errorTitle'))}</h1>
    <p>${escapeHtml(t('catalog.errorBody'))}</p>
    <div class="state-actions">
      <button type="button" class="btn btn-primary" data-action="retry-load">
        ${ICONS.refresh}<span>${escapeHtml(t('catalog.retry'))}</span>
      </button>
      <a class="btn btn-ghost" href="${escapeHtml(withLocale('index.html#apps'))}">
        ${ICONS.arrowLeft}<span>${escapeHtml(t('details.notFoundAction'))}</span>
      </a>
    </div>
    <p class="state-detail">${escapeHtml(catalogErrorMessage(error))}</p>
  </section>`;
  root.setAttribute('aria-busy', 'false');
  setDocumentMeta(t('details.errorTitle'), t('catalog.errorBody'));
  const schemaScript = document.getElementById('schema-json-ld');
  if (schemaScript) schemaScript.textContent = '{}';
}

async function load() {
  renderLoading();
  const id = new URLSearchParams(window.location.search).get('id')?.trim();
  if (!id) {
    renderNotFound();
    return;
  }

  try {
    const [{ apps }, archive] = await Promise.all([
      loadCatalog(),
      loadReleaseArchive(),
    ]);
    const app = getAppById(apps, id);
    if (!app) {
      renderNotFound();
      return;
    }
    state.apps = apps;
    state.app = app;
    state.archive = archive;
    state.error = null;
    state.status = 'ready';
    renderApp(app, apps, archive);
  } catch (error) {
    console.error('[Madar] Failed to load release:', error);
    state.error = error;
    renderError(error);
  }
}

function handleLocaleChange() {
  if (state.status === 'ready' && state.app) {
    renderApp(state.app, state.apps, state.archive);
  } else if (state.status === 'not-found') {
    renderNotFound();
  } else if (state.status === 'error') {
    renderError(state.error);
  } else {
    renderLoading();
  }
}

root.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry-load"]')) load();
});

root.addEventListener('click', async (event) => {
  const btn = event.target.closest('[data-share-id]');
  if (!btn) return;
  event.preventDefault();
  event.stopPropagation();
  const app = state.apps.find((item) => item.id === btn.dataset.shareId) || state.app;
  if (app) {
    const url = new URL(window.location.href);
    url.hash = '';
    await shareApp(app, url.href);
  }
});

root.addEventListener('change', (event) => {
  const select = event.target.closest('[data-detail-platform-select]');
  if (!select) return;
  state.selectedPlatform = select.value || null;
  root.querySelectorAll('.platform-download[data-platform]').forEach((section) => {
    section.hidden = state.selectedPlatform !== section.dataset.platform;
  });
});

root.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-gallery-index]');
  if (trigger) {
    openLightbox(Number(trigger.dataset.galleryIndex));
    return;
  }
  if (event.target.closest('[data-lightbox-close]')) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && lightboxOpen) closeLightbox();
});

initI18n();
initDownloadFeedback();
window.addEventListener('localechange', handleLocaleChange);
load();
