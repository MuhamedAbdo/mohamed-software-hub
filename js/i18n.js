export const DEFAULT_LOCALE = 'ar';

export const SUPPORTED_LOCALES = ['ar', 'en'];

export const LOCALE_STORAGE_KEY = 'msh.locale';

export const LOCALE_META = {
  ar: { label: 'العربية', dir: 'rtl', intl: 'ar-u-nu-latn-ca-gregory' },
  en: { label: 'English', dir: 'ltr', intl: 'en-US' },
};

const messages = {
  ar: {
    'meta.homeTitle': 'Madar — Apps, Tools & More | تطبيقات وأدوات وبرامج',
    'meta.homeDescription':
      'مدار (Madar) — تطبيقات وأدوات وبرامج لنظامي Android وWindows وأكثر. استعرض تفاصيل الإصدارات وأحجام الملفات وملاحظات التحديث وحالة الإتاحة، مع واجهة عربية وإنجليزية. بلا حسابات.',
    'meta.notFoundTitle': 'الصفحة غير موجودة — Madar',
    'meta.notFoundDescription': 'الصفحة التي تبحث عنها غير موجودة على Madar.',
    'meta.detailsTitle': 'تفاصيل الإصدار — Madar',
    'meta.detailsDescription':
      'تفاصيل الإصدار وسجل التغييرات وحالة الإتاحة لتطبيق على Madar.',
    'meta.ogTitle': 'Madar — Apps, Tools & More',
    'meta.ogDescription': 'تطبيقات وأدوات وأكثر — Your Software Journey ... Around the World.',

    'a11y.skip': 'تخطَّ إلى المحتوى الرئيسي',
    'a11y.language': 'اللغة',

    'nav.homeAria': 'Madar — Apps, Tools & More — الصفحة الرئيسية',
    'nav.primary': 'التنقل الرئيسي',
    'nav.footerLabel': 'روابط التذييل',
    'nav.apps': 'التطبيقات',
    'nav.how': 'كيف يعمل',
    'nav.browse': 'تصفّح التطبيقات',

    'notFound.eyebrow': 'خطأ 404',
    'notFound.title': 'هذه الصفحة سلكت طريقًا غير متوقع.',
    'notFound.body':
      'الصفحة التي تبحث عنها غير موجودة أو نُقلت. كل التطبيقات وملاحظات الإصدارات تجدها في الصفحة الرئيسية.',
    'notFound.cta': 'العودة إلى Madar',

    'notice.demo':
      'كتالوج تجريبي — العناصر المعلَّمة بـ«عيّنة» بيانات توضيحية، وتُعرض بيانات التطبيقات الحقيقية كما هي. استبدل روابط التنزيل المؤقتة في \u2066data/apps.json\u2069 بملفات GitHub Releases الحقيقية.',

    'hero.eyebrow': 'Your Software Journey ... Around the World',
    'hero.statsLabel': 'نظرة سريعة على الكتالوج',
    'hero.latestRegion': 'أحدث إصدار',
    'hero.titleLine1': 'تطبيقات وأدوات وأكثر،',
    'hero.titleAccent': 'في مكان واحد.',
    'hero.lead':
      'استكشف تطبيقات Android وبرامج Windows وأدوات مختارة من Madar — مع تفاصيل الإصدارات وملاحظات التحديث وحالة الإتاحة. رحلتك البرمجية حول العالم، بلا حسابات وبلا تعقيد.',
    'hero.browse': 'تصفّح الكتالوج',
    'hero.how': 'كيف يعمل الموقع',
    'hero.statApps': 'تطبيقات وأدوات',
    'hero.statPlatforms': 'المنصات',
    'hero.statAccounts': 'حسابات مطلوبة',
    'hero.consoleTitle': 'madar · latest-release',
    'hero.consoleTag': 'بث مباشر',
    'hero.consoleCommand': 'madar latest',
    'hero.latestBadge': 'أحدث إصدار',
    'hero.viewRelease': 'عرض الإصدار',
    'hero.consoleMeta': 'عبر GitHub Releases',
    'hero.consoleMetaMulti': 'إصدار متعدد المنصات',

    'catalog.eyebrow': 'الكتالوج',
    'catalog.title': 'اعثر على تطبيقك التالي.',
    'catalog.lead':
      'ابحث بالاسم، وصفِّ حسب المنصة، وافتح أي عنصر لملاحظات الإصدار وتفاصيل الإتاحة.',
    'catalog.searchLabel': 'ابحث في التطبيقات',
    'catalog.searchPlaceholder': 'ابحث بالاسم أو الوصف…',
    'catalog.searchHint': 'اضغط / للبحث',
    'catalog.clearSearch': 'مسح البحث',
    'catalog.filterLabel': 'التصفية حسب المنصة',
    'catalog.all': 'الكل',
    'catalog.resultCount': 'عرض {shown} من {total} {word}',
    'catalog.loading': 'جارٍ تحميل الكتالوج…',
    'catalog.emptyTitle': 'لا توجد تطبيقات تطابق بحثك.',
    'catalog.emptyBody': 'جرّب كلمة مختلفة أو امسح عوامل التصفية لرؤية الكتالوج كاملًا.',
    'catalog.emptyAction': 'مسح البحث والتصفية',
    'catalog.errorTitle': 'تعذّر تحميل الكتالوج.',
    'catalog.errorBody':
      'تأكد من تقديم الموقع عبر HTTP ومن صلاحية \u2066data/apps.json\u2069 وتوافره.',
    'catalog.errorNetwork': 'تعذّر الاتصال بالشبكة أثناء تحميل الكتالوج.',
    'catalog.errorHttp': 'فشل طلب الكتالوج (رمز HTTP {status}).',
    'catalog.errorInvalidJson': 'ملف الكتالوج ليس بتنسيق JSON صالح.',
    'catalog.errorInvalidCatalog': 'ملف الكتالوج لا يحتوي على قائمة تطبيقات صالحة.',
    'catalog.errorUnknown': 'حدث خطأ غير متوقع أثناء تحميل الكتالوج.',
    'catalog.retry': 'إعادة المحاولة',
    'catalog.noAppsTitle': 'لم يُنشر أي تطبيق بعد.',
    'catalog.noAppsBody':
      'ستظهر الإصدارات الجديدة هنا فور إضافتها إلى \u2066data/apps.json\u2069.',

    'platform.android': 'أندرويد',
    'platform.windows': 'ويندوز',
    'platform.linux': 'لينكس',

    'card.sample': 'عيّنة',
    'card.download': 'تنزيل',
    'card.details': 'التفاصيل',
    'card.version': 'الإصدار',
    'card.updated': 'آخر تحديث',
    'card.size': 'الحجم',
    'card.downloadAria': 'تنزيل {name} الإصدار {version} لمنصة {platform}',
    'card.detailsAria': 'عرض تفاصيل {name}',
    'card.unavailable': 'الرابط غير متاح',
    'card.unavailableTitle': 'رابط التنزيل هذا ليس رابط ملف مباشرًا على GitHub Releases بعد.',
    'card.unavailablePendingTitle': 'لم تُضف روابط التنزيل لهذه المنصات بعد.',
    'card.choosePlatform': 'اختر المنصة',
    'card.choosePlatformAria': 'اختيار منصة تنزيل {name}',
    'card.share': 'مشاركة',
    'card.shareAria': 'مشاركة {name}',
    'card.comingSoon': 'قريبًا',
    'card.comingSoonNote':
      '{name} قيد التجهيز النهائي، وسيُتاح للتنزيل قريبًا بإذن الله.',
    'card.comingSoonTitle': 'التنزيل غير متاح مؤقتًا — سيتاح {name} قريبًا بإذن الله.',

    'how.eyebrow': 'كيف يعمل',
    'how.title': 'من الاكتشاف إلى التثبيت في ثلاث خطوات.',
    'how.lead': 'بلا شراء، بلا حساب، وبلا وسيط بينك وبين الملف.',
    'how.step1Title': 'اختر تطبيقك',
    'how.step1Body':
      'صفِّ حسب أندرويد أو ويندوز أو لينكس، ثم راجع الإصدار وحجم الملف وملاحظات الإصدار.',
    'how.step2Title': 'نزّل عند الإتاحة',
    'how.step2Body':
      'عند إتاحة التطبيق، يشير زر التنزيل مباشرةً إلى ملف الإصدار على GitHub Releases — وليس إلى صفحة وسيطة.',
    'how.step3Title': 'ثبّت وانطلق',
    'how.step3Body':
      'عند إتاحة الملف، يحفظه متصفحك مباشرةً. صيغ APK وEXE وMSI وZIP وAppImage وDEB وRPM مدعومة جميعها.',

    'footer.tagline':
      'تطبيقات وأدوات وأكثر من \u2068Madar\u2069 — \u2068Your Software Journey ... Around the World.\u2069 مصنوعة بعناية وتُتاح عبر GitHub Releases عند إطلاقها.',
    'footer.note': 'بلا حسابات، بلا تحويلات، برامج فقط.',
    'footer.rights': '\u2068© {year} Madar — Apps, Tools & More.\u2069 جميع الحقوق محفوظة.',
    'footer.demoNote': 'كتالوج تجريبي — العناصر المعلَّمة بـ«عيّنة» وروابط تنزيلها بيانات توضيحية.',
    'footer.github': 'مستودع الموقع على GitHub',

    'details.breadcrumbLabel': 'مسار التنقل',
    'details.back': 'العودة إلى جميع التطبيقات',
    'details.loading': 'جارٍ تحميل الإصدار…',
    'details.loadingName': 'جارٍ تحميل الإصدار',
    'details.loadingDescription':
      'جارٍ تحميل تفاصيل الإصدار وسجل التغييرات وحالة الإتاحة من Madar.',
    'details.factVersion': 'الإصدار',
    'details.factPlatforms': 'المنصات',
    'details.factUpdated': 'آخر تحديث',
    'details.factSize': 'حجم الملف',
    'details.factTotalSize': 'الحجم الإجمالي',
    'details.factFormat': 'صيغة الملف',
    'details.notesEyebrow': 'ملاحظات الإصدار',
    'details.whatsNew': 'الجديد في الإصدار {version}',
    'details.multiNotesTitle': 'ملاحظات الإصدارات',
    'details.released': 'صدر في {date}',
    'details.archiveEyebrow': 'الإصدارات السابقة',
    'details.archiveTitle': 'الإصدارات السابقة',
    'details.archiveVersion': 'إصدار سابق',
    'details.archivePublished': 'صدر في {date}',
    'details.archiveFile': 'ملف التنزيل',
    'details.archiveDownload': 'تنزيل',
    'details.archiveDownloadAria': 'تنزيل {name} لمنصة {platform}',
    'details.highlightsEyebrow': 'داخل التطبيق',
    'details.highlightsTitle': 'أبرز المزايا',
    'details.platformCompareEyebrow': 'المنصات',
    'details.platformCompareTitle': 'ما الفرق بين المنصات؟',
    'details.onlineEyebrow': 'الاتصال بالإنترنت',
    'details.onlineTitle': 'ما يحتاج إلى اتصال بالإنترنت',
    'details.downloadTitle': 'تنزيل مباشر',
    'details.downloadSubtitle': 'مستضاف على GitHub Releases',
    'details.downloadTitleMulti': 'تنزيل حسب المنصة',
    'details.downloadSubtitleMulti': 'ملف مستقل لكل منصة',
    'details.downloadSubtitleComingSoon': 'التنزيل غير متاح مؤقتًا',
    'details.comingSoonTitle': 'سيتاح قريبًا',
    'details.comingSoonBody':
      '{name} قيد التجهيز النهائي، وسيُتاح للتنزيل قريبًا بإذن الله.',
    'details.downloadFormat': 'تنزيل {format}',
    'details.downloadPendingTitle': 'رابط التنزيل غير متاح بعد',
    'details.downloadPendingBody':
      'لم يُضف رابط الملف لهذه المنصة إلى الكتالوج بعد. عند إضافة رابط GitHub Releases المباشر، سيصبح زر التحميل فعالًا تلقائيًا.',
    'details.file': 'الملف',
    'details.downloadVersion': 'تنزيل الإصدار {version}',
    'details.downloadAria': 'تنزيل {name} الإصدار {version} لمنصة {platform}',
    'details.directNote':
      'ينزّل متصفحك الملف مباشرةً من GitHub Releases. بلا حساب وبلا صفحة تحويل.',
    'details.demoTitle': 'عنصر تجريبي',
    'details.demoBody':
      'هذه بيانات توضيحية، لذا لا يوجد ملف مرفق بعد. في \u2066data/apps.json\u2069، استبدل \u2066downloadUrl\u2069 برابط ملف الإصدار الحقيقي وأزل علامة \u2066demo\u2069.',
    'details.metaTitle': '{name} — Madar',
    'details.metaDescription': 'نزّل {name} الإصدار {version} لمنصة {platform}. {description}',
    'details.metaDescriptionMulti': 'نزّل {name} لمنصات {platforms}. {description}',
    'details.metaDescriptionComingSoon': '{name} — سيتاح للتنزيل قريبًا. {description}',
    'details.metaDescriptionComingSoonMulti':
      '{name} لمنصات {platforms} — سيتاح للتنزيل قريبًا. {description}',
    'details.notFoundEyebrow': 'الإصدار غير موجود',
    'details.notFoundTitle': 'تعذّر العثور على هذا التطبيق.',
    'details.notFoundBody':
      'قد يكون الرابط قديمًا، أو ربما أُزيل التطبيق من الكتالوج.',
    'details.notFoundAction': 'العودة إلى الكتالوج',
    'details.metaNotFoundTitle': 'التطبيق غير موجود — Madar',
    'details.relatedEyebrow': 'تابع الاستكشاف',
    'details.relatedTitle': 'المزيد لمنصة {platform}',
    'details.relatedTitleMulti': 'المزيد من التطبيقات',
    'details.viewAll': 'عرض جميع التطبيقات',
    'details.galleryEyebrow': 'الصور',
    'details.galleryTitle': 'معرض الصور',
    'details.galleryHint': 'اضغط على أي صورة لعرضها بحجم أكبر.',
    'lightbox.close': 'إغلاق',
    'details.errorTitle': 'تعذّر تحميل هذا الإصدار.',

    'toast.demoDownload':
      'عنصر تجريبي — لا يوجد ملف مرفق بعد. أضف رابط GitHub Releases في \u2066data/apps.json\u2069 لتفعيل هذا التنزيل.',
    'toast.linkCopied': 'تم نسخ رابط التطبيق.',
  },
  en: {
    'meta.homeTitle': 'Madar — Apps, Tools & More',
    'meta.homeDescription':
      'Explore Android apps, Windows programs, and more from Madar, with release details, file sizes, changelogs, and availability. Your Software Journey ... Around the World — no account required.',
    'meta.notFoundTitle': 'Page not found — Madar',
    'meta.notFoundDescription': 'The page you are looking for does not exist on Madar.',
    'meta.detailsTitle': 'Release details — Madar',
    'meta.detailsDescription':
      'Release details, changelog, and availability for an app on Madar.',
    'meta.ogTitle': 'Madar — Apps, Tools & More',
    'meta.ogDescription': 'Apps, tools, and more — Your Software Journey ... Around the World.',

    'a11y.skip': 'Skip to main content',
    'a11y.language': 'Language',

    'nav.homeAria': 'Madar — Apps, Tools & More — home',
    'nav.primary': 'Primary',
    'nav.footerLabel': 'Footer',
    'nav.apps': 'Apps',
    'nav.how': 'How it works',
    'nav.browse': 'Browse apps',

    'notFound.eyebrow': 'Error 404',
    'notFound.title': 'This page took an unexpected detour.',
    'notFound.body':
      'The page you are looking for does not exist or has moved. Every app and release note lives on the main page.',
    'notFound.cta': 'Back to Madar',

    'notice.demo':
      'Demo catalog — items marked “Sample” use sample data, while real app listings keep their actual details. Replace the placeholder download links in data/apps.json with real GitHub Releases assets.',

    'hero.eyebrow': 'Your Software Journey ... Around the World',
    'hero.statsLabel': 'Catalog at a glance',
    'hero.latestRegion': 'Latest release',
    'hero.titleLine1': 'Apps, tools & more,',
    'hero.titleAccent': 'all in one place.',
    'hero.lead':
      'Explore Android apps, Windows programs, and more from Madar — with release details, clear notes, and availability at a glance. Your software journey around the world, with no accounts and no clutter.',
    'hero.browse': 'Browse the catalog',
    'hero.how': 'How Madar works',
    'hero.statApps': 'Apps & tools',
    'hero.statPlatforms': 'Platforms',
    'hero.statAccounts': 'Accounts needed',
    'hero.consoleTitle': 'madar · latest-release',
    'hero.consoleTag': 'live feed',
    'hero.consoleCommand': 'madar latest',
    'hero.latestBadge': 'Latest release',
    'hero.viewRelease': 'View release',
    'hero.consoleMeta': 'Via GitHub Releases',
    'hero.consoleMetaMulti': 'Multi-platform release',

    'catalog.eyebrow': 'The catalog',
    'catalog.title': 'Find your next app.',
    'catalog.lead':
      'Search by name, filter by platform, and open any listing for release notes and availability details.',
    'catalog.searchLabel': 'Search apps',
    'catalog.searchPlaceholder': 'Search apps by name or description…',
    'catalog.searchHint': 'Press / to search',
    'catalog.clearSearch': 'Clear search',
    'catalog.filterLabel': 'Filter by platform',
    'catalog.all': 'All platforms',
    'catalog.resultCount': 'Showing {shown} of {total} {word}',
    'catalog.loading': 'Loading the catalog…',
    'catalog.emptyTitle': 'No apps match your search.',
    'catalog.emptyBody': 'Try a different keyword or clear the filters to see the full catalog.',
    'catalog.emptyAction': 'Clear search & filters',
    'catalog.errorTitle': "We couldn't load the catalog.",
    'catalog.errorBody':
      'Make sure the site is served over HTTP and that data/apps.json is valid and available.',
    'catalog.errorNetwork': 'A network error occurred while loading the catalog.',
    'catalog.errorHttp': 'The catalog request failed (HTTP {status}).',
    'catalog.errorInvalidJson': 'The catalog file is not valid JSON.',
    'catalog.errorInvalidCatalog': 'The catalog file does not contain a valid list of apps.',
    'catalog.errorUnknown': 'An unexpected error occurred while loading the catalog.',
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
    'card.unavailablePendingTitle': 'Download links for these platforms have not been added yet.',
    'card.choosePlatform': 'Choose platform',
    'card.choosePlatformAria': 'Choose a download platform for {name}',
    'card.share': 'Share',
    'card.shareAria': 'Share {name}',
    'card.comingSoon': 'Coming soon',
    'card.comingSoonNote':
      '{name} is being finalized and will be available for download soon.',
    'card.comingSoonTitle': 'Downloads are temporarily unavailable — {name} is coming soon.',

    'how.eyebrow': 'How it works',
    'how.title': 'From discovery to install in three steps.',
    'how.lead': 'No checkout, no account, and no file locker in between.',
    'how.step1Title': 'Pick your app',
    'how.step1Body':
      'Filter by Android, Windows, or Linux, then check the version, file size, and release notes.',
    'how.step2Title': 'Download when available',
    'how.step2Body':
      'When an app is available, its download button points straight to the release file on GitHub Releases — never to a landing page.',
    'how.step3Title': 'Install and go',
    'how.step3Body':
      'Once a file is available, your browser saves it directly. APK, EXE, MSI, ZIP, AppImage, DEB, and RPM are all supported.',

    'footer.tagline':
      'Apps, tools, and more from Madar — Your Software Journey ... Around the World. Built with care and offered through GitHub Releases when available.',
    'footer.note': 'No accounts. No redirects. Just software.',
    'footer.rights': '© {year} Madar — Apps, Tools & More. All rights reserved.',
    'footer.demoNote': 'Demo catalog — items marked “Sample” and their download links are sample data.',
    'footer.github': 'GitHub repository',

    'details.breadcrumbLabel': 'Breadcrumb',
    'details.back': 'Back to all apps',
    'details.loading': 'Loading release…',
    'details.loadingName': 'Loading release',
    'details.loadingDescription':
      'Loading release details, changelog, and availability from Madar.',
    'details.factVersion': 'Version',
    'details.factPlatforms': 'Platforms',
    'details.factUpdated': 'Last updated',
    'details.factSize': 'File size',
    'details.factTotalSize': 'Total size',
    'details.factFormat': 'File format',
    'details.notesEyebrow': 'Release notes',
    'details.whatsNew': "What's new in v{version}",
    'details.multiNotesTitle': 'Release notes',
    'details.released': 'Released {date}',
    'details.archiveEyebrow': 'Previous versions',
    'details.archiveTitle': 'Previous Versions',
    'details.archiveVersion': 'Previous release',
    'details.archivePublished': 'Released {date}',
    'details.archiveFile': 'Download file',
    'details.archiveDownload': 'Download',
    'details.archiveDownloadAria': 'Download {name} for {platform}',
    'details.highlightsEyebrow': 'Inside the app',
    'details.highlightsTitle': 'Highlights',
    'details.platformCompareEyebrow': 'Platforms',
    'details.platformCompareTitle': 'How the platforms differ',
    'details.onlineEyebrow': 'Connectivity',
    'details.onlineTitle': 'What needs an internet connection',
    'details.downloadTitle': 'Direct download',
    'details.downloadSubtitle': 'Hosted on GitHub Releases',
    'details.downloadTitleMulti': 'Download by platform',
    'details.downloadSubtitleMulti': 'A separate file for each platform',
    'details.downloadSubtitleComingSoon': 'Downloads are temporarily unavailable',
    'details.comingSoonTitle': 'Coming soon',
    'details.comingSoonBody':
      '{name} is being finalized and will be available for download soon.',
    'details.downloadFormat': 'Download {format}',
    'details.downloadPendingTitle': 'Download link not available yet',
    'details.downloadPendingBody':
      'The file link for this platform has not been added to the catalog yet. Once a direct GitHub Releases URL is added, its download button activates automatically.',
    'details.file': 'File',
    'details.downloadVersion': 'Download v{version}',
    'details.downloadAria': 'Download {name} v{version} for {platform}',
    'details.directNote':
      'Your browser downloads the file straight from GitHub Releases. No account and no redirect page.',
    'details.demoTitle': 'Sample listing',
    'details.demoBody':
      'This is demo data, so no file is attached yet. In data/apps.json, replace downloadUrl with your real release asset link and remove the demo flag.',
    'details.metaTitle': '{name} — Madar',
    'details.metaDescription': 'Download {name} v{version} for {platform}. {description}',
    'details.metaDescriptionMulti': 'Download {name} for {platforms}. {description}',
    'details.metaDescriptionComingSoon': '{name} — coming soon. {description}',
    'details.metaDescriptionComingSoonMulti':
      '{name} for {platforms} — coming soon. {description}',
    'details.notFoundEyebrow': 'Release not found',
    'details.notFoundTitle': "We couldn't find that app.",
    'details.notFoundBody':
      'The link may be outdated, or the app may have been removed from the catalog.',
    'details.notFoundAction': 'Back to the catalog',
    'details.metaNotFoundTitle': 'App not found — Madar',
    'details.relatedEyebrow': 'Keep exploring',
    'details.relatedTitle': 'More for {platform}',
    'details.relatedTitleMulti': 'More apps',
    'details.viewAll': 'View all apps',
    'details.galleryEyebrow': 'Screenshots',
    'details.galleryTitle': 'Image gallery',
    'details.galleryHint': 'Tap an image to view it larger.',
    'lightbox.close': 'Close',
    'details.errorTitle': "We couldn't load this release.",

    'toast.demoDownload':
      'Sample listing — no file is attached yet. Add your GitHub Releases URL in data/apps.json to enable this download.',
    'toast.linkCopied': 'App link copied to clipboard.',
  },
};

function readUrlLocale() {
  try {
    const params = new URL(window.location.href).searchParams;
    if (!params.has('lang')) return { present: false, locale: null };
    const requested = params.get('lang') ?? '';
    const normalized = requested.trim().toLowerCase();
    return {
      present: true,
      locale: SUPPORTED_LOCALES.includes(normalized) ? normalized : DEFAULT_LOCALE,
    };
  } catch {
    return { present: false, locale: null };
  }
}

function readStoredLocale() {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return SUPPORTED_LOCALES.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

function persistLocale(locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the session still switches.
  }
}

function updateUrlLocale(locale, { onlyIfPresent = false } = {}) {
  try {
    const url = new URL(window.location.href);
    const values = url.searchParams.getAll('lang');
    if (onlyIfPresent && !values.length) return;
    if (values.length === 1 && values[0] === locale) return;
    url.searchParams.set('lang', locale);
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  } catch {
    // file:// or sandboxed contexts may reject history updates; switching still works.
  }
}

export function resolveLocale() {
  const fromUrl = readUrlLocale();
  if (fromUrl.present) return { locale: fromUrl.locale, source: 'url' };
  const stored = readStoredLocale();
  if (stored) return { locale: stored, source: 'storage' };
  return { locale: DEFAULT_LOCALE, source: 'default' };
}

const initial = resolveLocale();
let currentLocale = initial.locale;
let switcherBound = false;
let historyBound = false;
let storageAvailable = null;

function canUseLocaleStorage() {
  if (storageAvailable !== null) return storageAvailable;
  try {
    const probe = `${LOCALE_STORAGE_KEY}.probe`;
    window.localStorage.setItem(probe, '1');
    const readable = window.localStorage.getItem(probe) === '1';
    window.localStorage.removeItem(probe);
    storageAvailable = readable;
  } catch {
    storageAvailable = false;
  }
  return storageAvailable;
}

export function getLocale() {
  return currentLocale;
}

export function getDirection(locale = currentLocale) {
  return LOCALE_META[locale]?.dir ?? 'ltr';
}

export function getIntlLocale(locale = currentLocale) {
  return LOCALE_META[locale]?.intl ?? 'en-US';
}

export function withLocale(href, locale = currentLocale) {
  if (canUseLocaleStorage()) return href;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return href;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return href;
    url.searchParams.set('lang', locale);
    const currentPath = window.location.pathname;
    const baseDir = currentPath.slice(0, currentPath.lastIndexOf('/') + 1);
    let path;
    if (href.startsWith('/')) {
      path = url.pathname;
    } else if (url.pathname.startsWith(baseDir)) {
      path = url.pathname.slice(baseDir.length);
    } else {
      path = url.pathname;
    }
    return `${path}${url.search}${url.hash}`;
  } catch {
    return href;
  }
}

function isLocalizableHref(anchor) {
  if (!anchor || anchor.hasAttribute('download')) return false;
  const href = anchor.getAttribute('href');
  if (!href) return false;
  return !/^(?:#|mailto:|tel:|javascript:)/i.test(href);
}

function syncLocaleLinks(root = document) {
  root.querySelectorAll('a[href]').forEach((anchor) => {
    if (!isLocalizableHref(anchor)) return;
    const href = anchor.getAttribute('href');
    const localized = withLocale(href);
    if (localized !== href) anchor.setAttribute('href', localized);
  });
}

export function translateIn(locale, key, vars = {}) {
  const table = messages[locale] ?? messages[DEFAULT_LOCALE];
  const template = table[key] ?? messages[DEFAULT_LOCALE][key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function appsWord(count) {
  const n = Number.isFinite(count) ? Math.abs(Math.trunc(count)) : 0;
  if (currentLocale === 'ar') {
    if (n === 1) return 'تطبيق';
    if (n === 2) return 'تطبيقين';
    if (n >= 3 && n <= 10) return 'تطبيقات';
    return 'تطبيق';
  }
  return n === 1 ? 'app' : 'apps';
}

export function t(key, vars = {}) {
  return translateIn(currentLocale, key, vars);
}

export function setLocale(locale, { persist = true, updateUrl = true, root = document } = {}) {
  const normalized = String(locale ?? '')
    .trim()
    .toLowerCase();
  const target = SUPPORTED_LOCALES.includes(normalized) ? normalized : DEFAULT_LOCALE;
  const previous = currentLocale;
  currentLocale = target;

  if (persist) persistLocale(target);
  if (updateUrl) updateUrlLocale(target);
  applyTranslations(root);

  if (target !== previous) {
    window.dispatchEvent(new CustomEvent('localechange', { detail: { locale: target, previous } }));
  }
  return currentLocale;
}

export function applyTranslations(root = document) {
  const lang = currentLocale;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = getDirection(lang);
  html.dataset.locale = lang;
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

  document.querySelectorAll('[data-set-locale]').forEach((button) => {
    const active = button.dataset.setLocale === lang;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  syncLocaleLinks(root);
  html.classList.add('i18n-ready');
}

export function bindLocaleSwitcher(root = document) {
  if (switcherBound) return;
  switcherBound = true;
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-set-locale]');
    if (!button) return;
    const locale = button.dataset.setLocale;
    if (!SUPPORTED_LOCALES.includes(locale) || locale === currentLocale) return;
    setLocale(locale);
  });
}

function bindHistorySync(root = document) {
  if (historyBound) return;
  historyBound = true;
  const sync = () => {
    const resolved = resolveLocale();
    const target = resolved.locale;
    updateUrlLocale(target, { onlyIfPresent: true });
    if (target !== currentLocale) {
      setLocale(target, { persist: true, updateUrl: false, root });
    } else if (readStoredLocale() !== target) {
      persistLocale(target);
    }
  };
  window.addEventListener('popstate', sync);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) sync();
  });
}

export function initI18n(root = document) {
  if (initial.source === 'url' && initial.locale === currentLocale) {
    persistLocale(currentLocale);
  }
  updateUrlLocale(currentLocale, { onlyIfPresent: true });
  bindLocaleSwitcher(root);
  bindHistorySync(root);
  applyTranslations(root);
}
