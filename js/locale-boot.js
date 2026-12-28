(function () {
  var SUPPORTED = ['ar', 'en'];
  var DEFAULT_LOCALE = 'ar';
  var STORAGE_KEY = 'msh.locale';
  var GUARD_FALLBACK_MS = 800;
  var root = document.documentElement;
  var locale = null;
  var hasUrlLocale = false;

  try {
    var url = new URL(window.location.href);
    hasUrlLocale = url.searchParams.has('lang');
    if (hasUrlLocale) {
      var requested = url.searchParams.get('lang') || '';
      var normalized = requested.trim().toLowerCase();
      locale = SUPPORTED.indexOf(normalized) !== -1 ? normalized : DEFAULT_LOCALE;
    }
  } catch (error) {
    hasUrlLocale = false;
    locale = null;
  }

  if (!hasUrlLocale) {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && SUPPORTED.indexOf(stored) !== -1) locale = stored;
    } catch (error) {
      locale = null;
    }
    if (!locale) locale = DEFAULT_LOCALE;
  }

  if (hasUrlLocale) {
    try {
      var current = new URL(window.location.href);
      var values = current.searchParams.getAll('lang');
      if (values.length !== 1 || values[0] !== locale) {
        current.searchParams.set('lang', locale);
        window.history.replaceState(
          window.history.state,
          '',
          current.pathname + current.search + current.hash,
        );
      }
    } catch (error) {
      // URL synchronization is best-effort when history is restricted.
    }
  }

  root.lang = locale;
  root.dir = locale === 'ar' ? 'rtl' : 'ltr';
  root.setAttribute('data-locale', locale);
  root.classList.add('js');

  if (locale === 'en') {
    window.setTimeout(function () {
      if (!root.classList.contains('i18n-ready')) root.classList.add('i18n-fallback');
    }, GUARD_FALLBACK_MS);
  }
})();
