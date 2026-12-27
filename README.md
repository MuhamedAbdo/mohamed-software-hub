# Mohamed Software Hub

متجر شخصي ثابت (Static Website) لعرض برامج وتطبيقات **محمد** وتنزيلها مباشرة من **GitHub Releases** دون تسجيل أو حسابات، مبني بـ HTML5 وCSS3 وJavaScript (Vanilla ES Modules) بدون Backend وبدون قاعدة بيانات، وجاهز للنشر على **Cloudflare Pages** مجانًا.

> **ملاحظة مهمة:** جميع التطبيقات الحالية في `data/apps.json` هي **بيانات تجريبية توضيحية** (`demo: true`)، وروابط التنزيل فيها عناوين وهمية بصيغة GitHub Releases فقط لشرح التصميم. لا توجد أي ملفات APK أو EXE حقيقية أو وهمية داخل المشروع.

---

## 1. المزايا

- صفحة رئيسية تعرض التطبيقات في بطاقات: الأيقونة، الاسم، الوصف، الإصدار، تاريخ آخر تحديث، الحجم، ونظام التشغيل.
- بحث فوري بالاسم أو الوصف، وتصفية حسب المنصة: **Android / Windows / Linux**.
- صفحة تفاصيل مستقلة لكل تطبيق (`app.html?id=<id>`) تضم صفحة الإصدار، الملاحظات (Changelog)، زر تنزيل مباشر كبير، وتطبيقات مشابهة لنفس المنصة.
- واجهة إنجليزية مع بنية جاهزة لإضافة **العربية و RTL** لاحقًا من ملف واحد (`js/i18n.js`).
- تصميم Dark Mode متجاوب مع الكمبيوتر والتابلت والموبايل، بخطوط مستضافة محليًا (Inter و Space Grotesk) دون أي طلبات لمواقع خارجية.
- حماية من المدخلات الخاطئة: فحص صارم لروابط التنزيل، معاينة الأيقونات، معرّفات التطبيقات، والتواريخ، مع شاشات حالة (تحميل / خطأ + إعادة المحاولة / لا توجد نتائج / غير موجود).
- جاهز لـ Cloudflare Pages: ملف `_headers` لرؤوس الأمان والكاش، وصفحة `404.html` بهوية الموقع.

---

## 2. هيكل المشروع

```text
store/
├── index.html              # الصفحة الرئيسية (البحث، التصفية، البطاقات، أحدث إصدار)
├── app.html                # قالب صفحة تفاصيل التطبيق (يُقرأ ?id= من الرابط)
├── 404.html                # صفحة "غير موجود" لـ Cloudflare Pages
├── _headers                # رؤوس HTTP لـ Cloudflare Pages (أمان + كاش)
├── data/
│   └── apps.json           # الملف الوحيد الذي تعدّله لإدارة التطبيقات
├── css/
│   └── styles.css          # نظام التصميم الكامل (Dark Mode + Responsive + RTL)
├── js/
│   ├── store.js            # قراءة apps.json + التحقق + البحث + التصفية + التنسيق
│   ├── i18n.js             # قاموس النصوص الإنجليزية وجاهزية العربية
│   ├── ui.js               # مكوّنات مشتركة: بطاقة التطبيق، زر التنزيل، التنبيهات
│   ├── home.js             # منطق الصفحة الرئيسية
│   └── details.js          # منطق صفحة التفاصيل
└── assets/
    ├── fonts/              # خطوط woff2 مستضافة محليًا
    └── icons/              # شعار الموقع، أيقونات المنصات، وأيقونات التطبيقات (SVG)
```

**قاعدة ذهبية:** لإضافة تطبيق أو تحديث إصدار، عدّل `data/apps.json` فقط. لا حاجة لتعديل أي ملف HTML أو CSS أو JavaScript.

---

## 3. التشغيل المحلي

الموقع يقرأ `data/apps.json` عبر `fetch`، لذلك **يجب** تشغيله من خلال سيرفر محلي؛ فتح `index.html` بالنقر المزدوج (`file://`) لن يعمل.

من داخل مجلد المشروع:

```bash
cd D:\projects\store
python -m http.server 8000 --bind 127.0.0.1
```

ثم افتح المتصفح على: `http://127.0.0.1:8000/`

أي سيرفر ثابت آخر يعمل أيضًا (مثل `npx serve` أو إضافة Live Server في VS Code). لا يوجد أمر بناء (Build) ولا تثبيت حزم.

---

## 4. بيانات التطبيقات: `data/apps.json`

```json
{
  "meta": {
    "schemaVersion": 1,
    "catalogUpdatedAt": "2026-12-27",
    "demo": true
  },
  "apps": [
    {
      "id": "deskflow",
      "name": "DeskFlow",
      "description": "A keyboard-first workspace launcher that keeps your files, notes, and daily shortcuts one keystroke away.",
      "icon": "assets/icons/app-deskflow.svg",
      "platform": "windows",
      "version": "3.0.2",
      "releaseDate": "2026-12-22",
      "fileSize": "46.5 MB",
      "downloadUrl": "https://github.com/your-github-username/mohamed-software-hub-releases/releases/download/deskflow-v3.0.2/DeskFlow-3.0.2.exe",
      "changelog": [
        "New command palette with fuzzy search across files, folders, and saved shortcuts.",
        "Added workspace profiles that restore a full set of folders and notes in one action.",
        "Reworked the settings screen and reduced idle memory usage by roughly 30%.",
        "Fixed a bug where pinned shortcuts could disappear after a restart."
      ],
      "demo": true
    }
  ]
}
```

### الحقول المطلوبة لكل تطبيق

| الحقل | النوع | القواعد |
| --- | --- | --- |
| `id` | نص | أحرف إنجليزية صغيرة وأرقام وشرطات مفردة فقط: `^[a-z0-9]+(?:-[a-z0-9]+)*$` — ويُستخدم في رابط صفحة التفاصيل `app.html?id=...`، لذا يجب أن يكون فريدًا وثابتًا. |
| `name` | نص | اسم التطبيق كما يظهر في البطاقات والعناوين. |
| `description` | نص | وصف مختصر (سطر إلى ثلاثة أسطر). |
| `icon` | نص | مسار محلي داخل المشروع يبدأ بـ `assets/icons/` وينتهي بـ `.svg` أو `.png` أو `.webp` أو `.jpg`. |
| `platform` | نص | واحدة فقط من: `android` أو `windows` أو `linux` (حروف صغيرة). |
| `version` | نص | مثل `3.0.2`. إذا كتبت `v3.0.2` تُزال البادئة `v` تلقائيًا. |
| `releaseDate` | نص | تاريخ صالح بصيغة `YYYY-MM-DD`. الترتيب في الموقع يتم تنازليًا حسب هذا التاريخ تلقائيًا. |
| `fileSize` | نص | حجم الملف كما تريد عرضه، مثل `46.5 MB`. |
| `downloadUrl` | نص | رابط مباشر لملف الإصدار على GitHub Releases (انظر القسم 5). |
| `changelog` | مصفوفة نصوص | قائمة غير فارغة من التغييرات (نقطة لكل عنصر). |
| `demo` | منطقي (اختياري) | `true` للإدخالات التجريبية فقط. **لا تضعه** عند إضافة تطبيق حقيقي (أو اجعله `false`). |

### سلوك التحقق

- أي إدخال ينقصه حقل مطلوب أو يحتوي قيمة غير صالحة **يُتجاهل** مع تحذير واضح في Console المتصفح، وتستمر بقية القائمة بالعمل.
- المعرّفات المكررة تُتجاهل (يُحتفظ بأول إدخال).
- الصيغ المدعومة للتنزيل تُستخرج تلقائيًا من الرابط: `APK`، `EXE`، `MSI`، `ZIP`، `AppImage`، `DEB`، `RPM`، `TAR.GZ`، `TAR.XZ`.
- الترتيب والعرض والتحديث كله تلقائي؛ لا تعدّل HTML أو JavaScript.

---

## 5. نظام التنزيل: روابط GitHub Releases المباشرة

### الرابط المطلوب

كل `downloadUrl` يجب أن يطابق النمط التالي بالضبط:

```text
https://github.com/<owner>/<repo>/releases/download/<tag>/<asset-file>
```

مثال:

```text
https://github.com/your-github-username/mohamed-software-hub-releases/releases/download/deskflow-v3.0.2/DeskFlow-3.0.2.exe
```

### قواعد الفحص الصارم

يُقبل الرابط فقط إذا تحققت **كل** الشروط التالية:

- البروتوكول `https://` والمضيف `github.com` حرفيًا (لا `http`، ولا نطاق مشابه مثل `github.com.evil.example`).
- المسار من الشكل `/owner/repo/releases/download/tag/file` (أربعة مقاطع بعد `download`).
- لا يحتوي على `?query` أو `#hash` ولا منفذ مخصص.

| نوع الرابط | النتيجة |
| --- | --- |
| `https://github.com/user/repo/releases/download/tag/App.exe` | ✅ مقبول |
| `https://github.com/user/repo/releases/tag/v1.0` (صفحة إصدار) | ❌ مرفوض |
| `https://github.com/user/repo` (صفحة مستودع) | ❌ مرفوض |
| `https://drive.google.com/...` | ❌ مرفوض |
| `http://github.com/...` أو رابط مع `?download=1` | ❌ مرفوض |

### كيف يبدأ التنزيل مباشرة؟

- عند إضافة تطبيق حقيقي (بدون `demo`) مع رابط صالح، يُرسم زر التنزيل كرابط `<a href="<downloadUrl>" download>` **بدون** `target="_blank"`، فيبدأ المتصفح تنزيل الملف مباشرة من خوادم GitHub (التي ترسل الملف كمرفق `Content-Disposition: attachment`).
- لا يوجد Proxy ولا Backend ولا إعادة تمرير للملفات؛ الملفات لا تُخزَّن داخل مجلد الموقع إطلاقًا.
- إذا كان الرابط غير صالح في إدخال حقيقي، يظهر الزر معطّلًا بعبارة `Link unavailable` مع تحذير في Console، بدل توجيه الزائر لرابط مكسور.
- الإدخالات التجريبية (`demo: true`) يظهر لها زر يشرح للمستخدم أن هذا إدخال تجريبي (Toast) ولا يفتح أي رابط.

### تجربة أن الرابط مباشر؟

بعد رفع الملف إلى GitHub Releases، نفّذ:

```bash
curl -I -L "https://github.com/<owner>/<repo>/releases/download/<tag>/<asset-file>"
```

يجب أن ينتهي الطلب بـ `HTTP/2 200` مع ترويسة `content-disposition: attachment; ...`، وأن يبدأ اسم الملف `<asset-file>`. (GitHub يُعيد التوجيه داخليًا إلى نطاق تخزين الملفات ثم يبدأ التنزيل مباشرة — هذا سلوك GitHub نفسه وليس توجيهًا لصفحة ويب.)

---

## 6. إضافة تطبيق جديد (خطوة بخطوة)

1. **ارفع الملف إلى GitHub Releases:**
   - أنشئ مستودعًا عامًا (Public) مخصصًا للملفات، مثل `mohamed-software-hub-releases`. (يمكن أن يكون نفس مستودع الموقع، لكن مستودع منفصل أنظف وأخف.)
   - من صفحة **Releases** اضغط **Draft a new release**.
   - اختر Tag جديدًا بالاصطلاح المقترح: `<id>-v<version>` مثل `deskflow-v3.0.2`.
   - أرفق ملف البرنامج (`.apk` / `.exe` / `.msi` / `.zip` / `.AppImage` / `.deb` / `.rpm` / `.tar.gz` ...) ثم انشر الإصدار (Publish release).
2. **انسخ رابط الملف المباشر:** من قسم **Assets** في صفحة الإصدار، انسخ رابط الملف (Copy link address). تأكد أنه بالشكل:
   `https://github.com/<owner>/<repo>/releases/download/<tag>/<asset-file>`
3. **أضف الأيقونة:** ضع ملف الأيقونة داخل `assets/icons/` (مثل `app-my-tool.svg`). الأبعاد المقترحة: مربع بأبعاد 128×128 على الأقل.
4. **أضف كائنًا جديدًا في مصفوفة `apps` داخل `data/apps.json`:**

   ```json
   {
     "id": "my-tool",
     "name": "My Tool",
     "description": "A short, clear summary of what the app does.",
     "icon": "assets/icons/app-my-tool.svg",
     "platform": "android",
     "version": "1.0.0",
     "releaseDate": "2027-01-05",
     "fileSize": "18.2 MB",
     "downloadUrl": "https://github.com/your-github-username/mohamed-software-hub-releases/releases/download/my-tool-v1.0.0/My-Tool-1.0.0.apk",
     "changelog": [
       "First public release.",
       "Offline notes with instant search."
     ]
   }
   ```

   - لا تكتب `"demo": true` للتطبيق الحقيقي.
   - التاريخ الجديد يجعل التطبيق يظهر أولًا ويصبح "أحدث إصدار" في الواجهة تلقائيًا.
5. **اختبر محليًا:** شغّل السيرفر المحلي وتأكد من ظهور البطاقة، صفحة التفاصيل، وأن زر التنزيل يبدأ التنزيل فعلًا. راقب Console المتصفح لأي تحذير من `store.js`.
6. **انشر:** ارفع التغييرات إلى مستودع الموقع (Cloudflare Pages سيعيد النشر تلقائيًا عند الربط بـ Git، أو ارفع المجلد يدويًا).

## 7. تحديث إصدار موجود

لا تنشئ إدخالًا جديدًا لنفس التطبيق. بدلًا من ذلك:

1. ارفع الملف الجديد إلى GitHub Releases مع Tag جديد (مثل `deskflow-v3.1.0`) في نفس المستودع.
2. عدّل كائن التطبيق الموجود في `data/apps.json`:
   - حدّث `version` (مثل `3.1.0`).
   - حدّث `releaseDate` بتاريخ اليوم بصيغة `YYYY-MM-DD`.
   - حدّث `fileSize` بالحجم الجديد.
   - استبدل `downloadUrl` برابط الملف الجديد المباشر.
   - استبدل مصفوفة `changelog` بتغييرات الإصدار الجديد.
   - (اختياري) استبدل `icon` و `description`.
3. احفظ الملف واختبر محليًا ثم انشر.

الإصدارات القديمة تبقى محفوظة في صفحة Releases على GitHub، لكن الموقع يعرض ويحمّل أحدث إصدار مذكور في `apps.json` فقط.

---

## 8. الانتقال من البيانات التجريبية إلى الإطلاق الحقيقي

الوضع الحالي تجريبي بالكامل، ويظهر ذلك للزائر عبر:

- شريط تنبيه أعلى القائمة وآخر في التذييل (مرتبطان بـ `meta.demo: true`).
- شارة `SAMPLE` على كل بطاقة تطبيق وصفحة تفاصيل (مرتبطة بـ `demo: true` لكل تطبيق).
- زر تنزيل يعرض رسالة توضيحية بدل فتح الرابط.

**عند جاهزية النشر الحقيقي:**

1. أنشئ مستودع GitHub Releases خاصًا بك وارفع ملفاتك الحقيقية.
2. لكل تطبيق حقيقي: استبدل `downloadUrl` بالرابط المباشر، واستبدل `icon` بأيقونتك، واحذف السطر `"demo": true`.
3. احذف الإدخالات التجريبية التي لا تريدها.
4. اجعل `"demo": false` في `meta` (أو احذف الحقل) — عندها يختفي شريط التنبيه وملاحظة التذييل.
5. اختبر أن كل زر تنزيل يبدأ التنزيل فعلًا.

> لا تُبقِ أي إدخال `demo: true` بروابط وهمية في النسخة المنشورة؛ فزرّه لا ينزّل شيئًا بالتصميم.

---

## 9. النشر على Cloudflare Pages

المشروع لا يحتاج Build؛ هو ملفات ثابتة فقط.

### الطريقة الأولى: الربط بمستودع GitHub (مستحسن)

1. ارفع محتويات مجلد `store` إلى مستودع GitHub (مثل `mohamed-software-hub`).
2. من لوحة Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** واختر المستودع.
3. إعدادات البناء:
   - **Framework preset:** `None`
   - **Build command:** اتركه فارغًا
   - **Build output directory:** `/` (جذر المستودع)
4. اضغط **Save and Deploy**. عند كل `git push` تُنشر النسخة الجديدة تلقائيًا.

### الطريقة الثانية: الرفع المباشر (Direct Upload)

```bash
npx wrangler pages deploy D:\projects\store --project-name mohamed-software-hub
```

(يتطلب حساب Cloudflare؛ لم يُنفَّذ ضمن هذا المشروع.)

### ملاحظات النشر

- ملف `_headers` في الجذر يطبّق تلقائيًا على Cloudflare Pages:
  - رؤوس أمان: `Content-Security-Policy`، `X-Content-Type-Options`، `X-Frame-Options`، `Referrer-Policy`، `Permissions-Policy`.
  - `Cache-Control: public, max-age=0, must-revalidate` لملف `data/apps.json` حتى تظهر تحديثات التطبيقات فورًا.
  - كاش يوم واحد لملفات `assets/` (الأيقونات والخطوط).
  - ملاحظة: CSP تسمح بـ `'unsafe-inline'` للأنماط فقط لأن بعض عناصر الهيكل العظمي (Skeleton) تستخدم `style="..."`؛ السكربتات مسموحة من نفس الأصل فقط.
- `404.html` يُعرض تلقائيًا لأي مسار غير موجود.
- يمكنك ربط نطاق مخصص مجاني من **Custom domains** في Cloudflare Pages.
- لا تحتاج أي متغيرات بيئة أو أسرار.

---

## 10. إضافة اللغة العربية مستقبلًا

البنية جاهزة للترجمة من ملف واحد:

1. في `js/i18n.js`: انسخ كائن `messages.en` إلى `messages.ar` وترجم قيمه، وأزل التعليق عن `ar` في `LOCALE_META` (مع `dir: 'rtl'`).
2. أضف `'ar'` إلى المصفوفة `SUPPORTED_LOCALES`.
3. جرّب `http://127.0.0.1:8000/?lang=ar` (ونفس المعامل في `app.html?id=deskflow&lang=ar`) وسيقوم `applyTranslations()` تلقائيًا بضبط `lang="ar"` و `dir="rtl"` على الصفحة، مع قواعد CSS المنطقية الموجودة مسبقًا (`inset-inline`, `margin-inline`, إلخ) وقواعد RTL الأولية للأيقونات (راجع قسم `RTL readiness` في `css/styles.css`).
4. محتوى التطبيقات نفسه (`data/apps.json`: الاسم والوصف وChangelog) إنجليزي حاليًا؛ لاحقًا يمكن إضافة حقول عربية اختيارية في JSON عند الحاجة.

> ملاحظة: اختيار اللغة الحالي يتم عبر المعامل `?lang=` في الرابط فقط؛ عند إضافة مبدّل لغة لاحقًا يمكن استخدام `setLocale()` وحفظ الاختيار في `localStorage` إن رغبت.

---

## 11. استكشاف الأخطاء

| المشكلة | السبب المحتمل والحل |
| --- | --- |
| القائمة لا تظهر وتظهر رسالة "Couldn't load the catalog" | غالبًا فُتح الموقع عبر `file://` أو أن مسار `data/apps.json` غير صحيح. شغّل سيرفرًا محليًا (القسم 3). |
| تطبيق لا يظهر رغم وجوده في JSON | تحقق من Console المتصفح: سيكون هناك تحذير يوضح الحقل الخاطئ (مثل `platform` غير مسموح أو `releaseDate` غير صالح أو `id` مكرر). |
| زر التنزيل يظهر `Link unavailable` | الرابط لا يطابق نمط GitHub Releases المباشر. استخدم الرابط بالشكل `/owner/repo/releases/download/tag/file` بدون `?` أو `#`. |
| تعديل الإصدار لا يظهر بعد النشر | تأكد أن `Cache-Control` لـ `data/apps.json` ما زال `max-age=0, must-revalidate` في `_headers`، ثم أعد تحميل الصفحة بتحديث قسري. |
| رفع ملف كبير جدًا إلى GitHub Releases | حد GitHub للملف الواحد في Releases هو 2 GiB. |

---

## 12. ما تم التحقق منه محليًا

- تشغيل الموقع عبر سيرفر HTTP محلي والاختبار في متصفح Chromium حقيقي (Desktop 1440، Laptop 1024، Tablet 834، Mobile 390).
- 50 فحصًا للواجهة والتفاعلات (البطاقات، البحث، التصفية، الحالات الفارغة، زر `/`، Escape، التنقل، Toast التنزيل التجريبي، عدم وجود تمرير أفقي، عدم وجود أخطاء JavaScript)، إضافة إلى 46 فحصًا إضافيًا (حالة فشل تحميل `apps.json` وإعادة المحاولة في الصفحتين، شكل روابط التنزيل الحقيقية/غير الصالحة، صفحة 404 على الكمبيوتر والموبايل).
- لم يُرفع أي شيء إلى GitHub ولم يُنشر الموقع على الإنترنت ولم تُنشأ أي ملفات APK/EXE.
