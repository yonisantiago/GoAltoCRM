import type { Catalog } from '../registry';

/** Arabic – reviewsources. */
export default {
  '(nur Sterne)': '(نجوم فقط)',
  'Abgerufen': 'تم الجلب',
  'Alle Plattformen': 'كل المنصات',
  'Ansehen': 'عرض',
  'Antwort veröffentlicht': 'تم نشر الرد',
  'Antwort': 'الرد',
  'Antworten': 'الردود',
  'Auf {platform} antworten': 'الرد على {platform}',
  'Bewertung je Plattform': 'التقييم لكل منصة',
  'Bewertung': 'التقييم',
  'Bewertungen importieren – {platform}': 'استيراد التقييمات – {platform}',
  'Bewertungen': 'التقييمات',
  'CSV mit Kopfzeile: author, rating, text, date, link, id (auch deutsch: Name, Sterne, Kommentar, Datum).': 'ملف CSV مع صف رأس: author, rating, text, date, link, id (تعمل الرؤوس الألمانية أيضًا: Name, Sterne, Kommentar, Datum).',
  'CSV-Datei wählen': 'اختر ملف CSV',
  'Diese Plattform erlaubt keine Antwort über ihre API – der Text wird kopiert, die Plattform öffnet sich.': 'لا تسمح هذه المنصة بالرد عبر API الخاص بها. يتم نسخ النص وتُفتح المنصة.',
  'Entwurf gespeichert': 'تم حفظ المسودة',
  'Entwurf speichern': 'حفظ المسودة',
  'Erst unter Einstellungen → Kanäle eine Facebook-Seite verbinden.': 'اربط صفحة Facebook أولًا ضمن الإعدادات ← القنوات.',
  'Gesamt': 'الإجمالي',
  'Import': 'استيراد',
  'Importieren': 'استيراد',
  'Importiert': 'تم الاستيراد',
  'KI-Antwort vorschlagen': 'اقتراح رد بالذكاء الاصطناعي',
  'Neue Bewertungen melden (Auslöser „Bewertung erhalten“)': 'إرسال إشعار بالتقييمات الجديدة (المشغّل «تم استلام تقييم»)',
  'Noch keine Bewertungen gespeichert.': 'لا توجد تقييمات محفوظة بعد.',
  'Plattform filtern': 'تصفية حسب المنصة',
  'Plattform verbinden': 'ربط المنصة',
  'Plattform': 'المنصة',
  'Schreibe…': 'جارٍ الكتابة…',
  'Seite wählen…': 'اختر الصفحة…',
  'Stand': 'آخر تحديث',
  'Text kopiert – auf der Plattform einfügen': 'تم نسخ النص. الصقه في المنصة',
  'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – oder Jameda, Kununu & Co. per Import: alle Bewertungen an einem Ort, mit KI-Antwortentwürfen.': 'Trustpilot وFacebook وProvenExpert وYelp وTripadvisor، أو Jameda وKununu وغيرها عبر الاستيراد: جميع التقييمات في مكان واحد مع مسودات ردود بالذكاء الاصطناعي.',
  'Verbinden': 'ربط',
  'Verbinde…': 'جارٍ الربط…',
  'Verbunden – erster Abruf: {error}': 'تم الربط. الجلب الأول: {error}',
  'Verbunden': 'مرتبط',
  'Web-Hook für automatische Lieferungen (POST, JSON)': 'Webhook للتسليم التلقائي (POST، JSON)',
  'Weitere Plattformen': 'منصات أخرى',
  'auf der Plattform': 'على المنصة',
  'aus': 'متوقف',
  '{n} von 5 Sternen': '{n} من 5 نجوم',
  '{platform} einschalten': 'تفعيل {platform}',
  '{platform} jetzt abrufen': 'جلب {platform} الآن',
  '{platform} pausieren': 'إيقاف {platform} مؤقتًا',
  '{platform} trennen': 'إلغاء ربط {platform}',
  '{platform} trennen? Die gespeicherten Bewertungen werden gelöscht.': 'هل تريد إلغاء ربط {platform}؟ سيتم حذف تقييماتها المحفوظة.',
  'Öffentlich antworten': 'الرد علنًا',
  'über die API': 'عبر API',
  '… oder hier einfügen': '… أو الصقه هنا',
  'Import (CSV, RSS, Web-Hook)': 'الاستيراد (CSV وRSS وWebhook)',
  'Eigene Anfragen': 'طلباتك الخاصة',
  'Bewertungen/Empfehlungen der Seite über die Graph-API mit dem Seiten-Token aus Einstellungen → Kanäle (Berechtigung pages_read_user_content, zum Antworten pages_manage_engagement).': 'تقييمات الصفحة وتوصياتها عبر Graph API باستخدام رمز الصفحة من الإعدادات ← القنوات (الإذن pages_read_user_content، وللرد pages_manage_engagement).',
  'Öffentliche Bewertungen über die Trustpilot Business API (API-Key). Mit API-Secret und dem Login eines Business-Users antwortet HyperLevel direkt.': 'التقييمات العامة عبر Trustpilot Business API (مفتاح API). ومع API secret وبيانات دخول مستخدم أعمال يردّ HyperLevel مباشرة.',
  'Die ProvenExpert-API liefert Gesamtnote und Anzahl (Widget, Statistik). Einzelne Bewertungen kommen über den Import (CSV-Export von ProvenExpert); geantwortet wird auf ProvenExpert.': 'تعرض ProvenExpert API التقييم العام والعدد (الأداة والإحصائيات). تأتي التقييمات الفردية عبر الاستيراد (تصدير CSV من ProvenExpert). ويتم الرد على ProvenExpert.',
  'Yelp Fusion API (API-Key): Note, Anzahl und die neuesten Auszüge – nur lesen. Yelp erlaubt kein dauerhaftes Speichern: HyperLevel behält nur, was der letzte Abruf geliefert hat. Antworten auf biz.yelp.com.': 'Yelp Fusion API (مفتاح API): التقييم والعدد وأحدث المقتطفات، للقراءة فقط. لا تسمح Yelp بالاحتفاظ الدائم: يحتفظ HyperLevel فقط بما أعاده آخر جلب. الرد عبر biz.yelp.com.',
  'Tripadvisor Content API (API-Key, Domain in der Freigabeliste): Note, Anzahl und die fünf neuesten Bewertungen – nur lesen. Antworten im Tripadvisor Management Center.': 'Tripadvisor Content API (مفتاح API، النطاق في قائمة السماح): التقييم والعدد وآخر خمسة تقييمات، للقراءة فقط. الرد في Tripadvisor Management Center.',
  'Für Plattformen ohne offizielle API (Jameda, Kununu, Golocal, …): CSV hochladen, einen RSS-/Atom-Feed abonnieren oder Bewertungen per Web-Hook schicken (z. B. aus Zapier/Make). Geantwortet wird auf der Plattform.': 'للمنصات بدون API رسمي (Jameda وKununu وGolocal وغيرها): حمّل ملف CSV أو اشترك في خلاصة RSS/Atom أو أرسل التقييمات عبر Webhook (مثلًا من Zapier/Make). ويتم الرد على المنصة.',
  'Seiten-ID': 'معرّف الصفحة',
  'Eine der unter Einstellungen → Kanäle verbundenen Seiten': 'إحدى الصفحات المرتبطة ضمن الإعدادات ← القنوات',
  'Domain bei Trustpilot': 'النطاق على Trustpilot',
  'Business-Unit-ID (optional)': 'معرّف وحدة الأعمال (اختياري)',
  'Wird sonst über die Domain gesucht': 'وإلا يتم البحث عبر النطاق',
  'API-Secret (zum Antworten)': 'API secret (للرد)',
  'Business-User (E-Mail, zum Antworten)': 'مستخدم الأعمال (البريد الإلكتروني، للرد)',
  'Passwort des Business-Users': 'كلمة مرور مستخدم الأعمال',
  'Profil-Link': 'رابط الملف',
  'Business-ID oder Alias': 'معرّف النشاط أو الاسم المستعار',
  'Sprache': 'اللغة',
  'Profil-Link (zum Antworten)': 'رابط الملف (للرد)',
  'RSS-/Atom-Feed (optional)': 'خلاصة RSS/Atom (اختياري)',
  Telefon: 'Phone', // en
  Adresse: 'Address', // en
  Website: 'Website', // en
  'Öffnungszeiten': 'Opening hours', // en
  Beschreibung: 'Description', // en
  'Noch nicht eingetragen': 'Not listed yet', // en
  'Wartet auf Bestätigung': 'Waiting for verification', // en
  Eingetragen: 'Listed', // en
  'Nicht verwendet': 'Not used', // en
  Montag: 'Monday', // en
  Dienstag: 'Tuesday', // en
  Mittwoch: 'Wednesday', // en
  Donnerstag: 'Thursday', // en
  Freitag: 'Friday', // en
  Samstag: 'Saturday', // en
  Sonntag: 'Sunday', // en
  '{n} Aufgaben angelegt': '{n} tasks created', // en
  'Keine neuen Aufgaben nötig': 'No new tasks needed', // en
  'Brancheneinträge': 'Business listings', // en
  'Name, Adresse, Telefon und Öffnungszeiten überall gleich: bei Google, Yelp, Apple und anderen Verzeichnissen.': 'Keep name, address, phone and hours the same everywhere: on Google, Yelp, Apple and other directories.', // en
  'Aufgaben anlegen': 'Create tasks', // en
  'Bericht für den Kunden': 'Client report', // en
  Verzeichnisse: 'Directories', // en
  Firmendaten: 'Business details', // en
  'Trage zuerst die richtigen Firmendaten ein. Damit wird jeder Eintrag verglichen.': 'Enter the correct business details first. Every listing is compared with them.', // en
  'Firmendaten eintragen': 'Enter business details', // en
  '{live} von {active} Verzeichnissen eingetragen': 'Listed in {live} of {active} directories', // en
  '{n} mit falschen Angaben': '{n} with wrong information', // en
  'Weitere Verzeichnisse': 'More directories', // en
  'Füge hinzu, was zur Branche passt.': 'Add the ones that fit the industry.', // en
  'Diese Seite zeigt immer den aktuellen Stand. Jeder mit dem Link kann sie öffnen; Suchmaschinen nehmen sie nicht auf.': 'This page always shows the current state. Anyone with the link can open it, and search engines are told not to list it.', // en
  'Prüfung ist über 90 Tage alt': 'Last check is over 90 days old', // en
  'Noch nicht verglichen': 'Not compared yet', // en
  'Falsch: {list}': 'Wrong: {list}', // en
  'Fehlt: {list}': 'Missing: {list}', // en
  Stimmt: 'Correct', // en
  'An Google gesendet': 'Sent to Google', // en
  'Google prüft die Änderung noch. Das kann einige Tage dauern.': 'Google is still reviewing the change. This can take a few days.', // en
  'Google aktualisieren': 'Update Google', // en
  'Google aktualisieren …': 'Update Google…', // en
  'Bei Google veröffentlichen': 'Publish to Google', // en
  'Diese Angaben werden im öffentlichen Google-Eintrag von {name} überschrieben:': 'These details will be replaced in the public Google listing of {name}:', // en
  Jetzt: 'Now', // en
  Neu: 'New', // en
  'wie in den Firmendaten': 'as in the business details', // en
  Gespeichert: 'Saved', // en
  Speichern: 'Save', // en
  'Eintrag suchen': 'Find the listing', // en
  'Verbinde das Google-Unternehmensprofil, dann liest und ändert die App den Eintrag direkt.': 'Connect the Google Business Profile and the app can read and change the listing directly.', // en
  'Jetzt verbinden': 'Connect now', // en
  'Mit Google verglichen': 'Compared with Google', // en
  'Moment …': 'One moment…', // en
  'Mit Google vergleichen': 'Compare with Google', // en
  Vergleich: 'Comparison', // en
  stimmt: 'correct', // en
  'nicht gefunden': 'not found', // en
  'Dort steht: {text}': 'It shows: {text}', // en
  Vergleichen: 'Compare', // en
  'Öffne den Eintrag, markiere alles auf der Seite, kopiere es und füge es hier ein. Die App sucht darin Name, Telefon, Adresse und Website.': 'Open the listing, select everything on the page, copy it and paste it here. The app looks for the name, phone, address and website.', // en
  'Speichere zuerst die Firmendaten.': 'Save the business details first.', // en
  'Zum Kopieren': 'Ready to copy', // en
  'Link zum Eintrag': 'Link to the listing', // en
  Notiz: 'Note', // en
  'Zum Beispiel, wem das Konto gehört. Keine Passwörter eintragen.': 'For example, who owns the account. Don’t enter passwords.', // en
  'Leere Felder aus Google ausgefüllt': 'Empty fields filled in from Google', // en
  'Leere Felder aus Google ausfüllen': 'Fill empty fields from Google', // en
  'Genau so, wie er am Laden und auf Rechnungen steht, ohne Werbezusätze.': 'Exactly as on the storefront and invoices, without slogans.', // en
  Kategorie: 'Category', // en
  'Straße und Hausnummer': 'Street address', // en
  Adresszusatz: 'Suite or unit', // en
  Stadt: 'City', // en
  Bundesstaat: 'State', // en
  Postleitzahl: 'ZIP code', // en
  'Arbeitet beim Kunden vor Ort: Adresse nicht anzeigen': 'Works at the customer’s location: don’t show the address', // en
  '{n} von 750 Zeichen': '{n} of 750 characters', // en
  'nicht angegeben': 'not given', // en
  'geöffnet': 'open', // en
  geschlossen: 'closed', // en
  '24 Stunden': '24 hours', // en
  '{day}, von': '{day}, from', // en
  '{day}, bis': '{day}, to', // en
  '+ zweite Zeit': '+ second time slot', // en
  'zweite Zeit entfernen': 'remove second time slot', // en
  'für Dienstag bis Freitag übernehmen': 'use for Tuesday to Friday', // en
  'Eigene Website prüfen': 'Check own website', // en
  'Geprüft wird die Startseite. Angaben, die erst im Browser geladen werden oder auf einer anderen Seite stehen, findet die Prüfung nicht.': 'This checks the home page. It can’t find details that only load in the browser or are on another page.', // en
  Name: 'Name', // en
  'Bei {name} verwalten': 'Manage on {name}', // en
  Status: 'Status', // en
} satisfies Catalog;
