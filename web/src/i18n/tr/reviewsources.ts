import type { Catalog } from '../registry';

/** Turkish – reviewsources. */
export default {
  '(nur Sterne)': '(yalnızca yıldız)',
  'Abgerufen': 'Alındı',
  'Alle Plattformen': 'Tüm platformlar',
  'Ansehen': 'Görüntüle',
  'Antwort veröffentlicht': 'Yanıt yayınlandı',
  'Antwort': 'Yanıt',
  'Antworten': 'Yanıtlar',
  'Auf {platform} antworten': 'Yanıtla: {platform}',
  'Bewertung je Plattform': 'Platforma göre puan',
  'Bewertung': 'Değerlendirme',
  'Bewertungen importieren – {platform}': 'Değerlendirmeleri içe aktar: {platform}',
  'Bewertungen': 'Değerlendirmeler',
  'CSV mit Kopfzeile: author, rating, text, date, link, id (auch deutsch: Name, Sterne, Kommentar, Datum).': 'Başlık satırlı CSV: author, rating, text, date, link, id (Almanca başlıklar da olur: Name, Sterne, Kommentar, Datum).',
  'CSV-Datei wählen': 'CSV dosyası seç',
  'Diese Plattform erlaubt keine Antwort über ihre API – der Text wird kopiert, die Plattform öffnet sich.': 'Bu platform API\'si üzerinden yanıt vermeye izin vermiyor: Metin kopyalanır ve platform açılır.',
  'Entwurf gespeichert': 'Taslak kaydedildi',
  'Entwurf speichern': 'Taslağı kaydet',
  'Erst unter Einstellungen → Kanäle eine Facebook-Seite verbinden.': 'Önce şu bölümde bir Facebook sayfası bağlayın: Ayarlar → Kanallar.',
  'Gesamt': 'Genel',
  'Import': 'İçe aktarma',
  'Importieren': 'İçe aktar',
  'Importiert': 'İçe aktarıldı',
  'KI-Antwort vorschlagen': 'AI yanıtı öner',
  'Neue Bewertungen melden (Auslöser „Bewertung erhalten“)': 'Yeni değerlendirmeleri bildir (“Değerlendirme alındı” tetikleyicisi)',
  'Noch keine Bewertungen gespeichert.': 'Henüz kayıtlı değerlendirme yok.',
  'Plattform filtern': 'Platforma göre filtrele',
  'Plattform verbinden': 'Platform bağla',
  'Plattform': 'Platform',
  'Schreibe…': 'Yazıyor…',
  'Seite wählen…': 'Sayfa seçin…',
  'Stand': 'Güncelleme',
  'Text kopiert – auf der Plattform einfügen': 'Metin kopyalandı, platforma yapıştırın',
  'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – oder Jameda, Kununu & Co. per Import: alle Bewertungen an einem Ort, mit KI-Antwortentwürfen.': 'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor; ya da içe aktarmayla Jameda, Kununu ve benzerleri: tüm değerlendirmeler tek yerde, AI yanıt taslaklarıyla.',
  'Verbinden': 'Bağla',
  'Verbinde…': 'Bağlanıyor…',
  'Verbunden – erster Abruf: {error}': 'Bağlandı. İlk alım: {error}',
  'Verbunden': 'Bağlandı',
  'Web-Hook für automatische Lieferungen (POST, JSON)': 'Otomatik teslimatlar için webhook (POST, JSON)',
  'Weitere Plattformen': 'Diğer platformlar',
  'auf der Plattform': 'platformda',
  'aus': 'kapalı',
  '{n} von 5 Sternen': '5 yıldız üzerinden {n}',
  '{platform} einschalten': 'Aç: {platform}',
  '{platform} jetzt abrufen': 'Şimdi al: {platform}',
  '{platform} pausieren': 'Duraklat: {platform}',
  '{platform} trennen': 'Bağlantıyı kes: {platform}',
  '{platform} trennen? Die gespeicherten Bewertungen werden gelöscht.': '{platform} bağlantısı kesilsin mi? Kayıtlı değerlendirmeler silinir.',
  'Öffentlich antworten': 'Herkese açık yanıtla',
  'über die API': 'API üzerinden',
  '… oder hier einfügen': '… veya buraya yapıştırın',
  'Import (CSV, RSS, Web-Hook)': 'İçe aktarma (CSV, RSS, webhook)',
  'Eigene Anfragen': 'Kendi istekleriniz',
  'Bewertungen/Empfehlungen der Seite über die Graph-API mit dem Seiten-Token aus Einstellungen → Kanäle (Berechtigung pages_read_user_content, zum Antworten pages_manage_engagement).': 'Sayfanın değerlendirmeleri/tavsiyeleri, Graph API üzerinden “Ayarlar → Kanallar” altındaki sayfa token\'ı ile alınır (izin: pages_read_user_content, yanıtlamak için pages_manage_engagement).',
  'Öffentliche Bewertungen über die Trustpilot Business API (API-Key). Mit API-Secret und dem Login eines Business-Users antwortet HyperLevel direkt.': 'Trustpilot Business API (API key) üzerinden herkese açık değerlendirmeler. API secret ve bir business user girişiyle HyperLevel doğrudan yanıtlar.',
  'Die ProvenExpert-API liefert Gesamtnote und Anzahl (Widget, Statistik). Einzelne Bewertungen kommen über den Import (CSV-Export von ProvenExpert); geantwortet wird auf ProvenExpert.': 'ProvenExpert API\'si genel puanı ve sayıyı verir (widget, istatistik). Tek tek değerlendirmeler içe aktarmayla gelir (ProvenExpert\'in CSV dışa aktarımı); yanıtlar ProvenExpert üzerinde yazılır.',
  'Yelp Fusion API (API-Key): Note, Anzahl und die neuesten Auszüge – nur lesen. Yelp erlaubt kein dauerhaftes Speichern: HyperLevel behält nur, was der letzte Abruf geliefert hat. Antworten auf biz.yelp.com.': 'Yelp Fusion API (API key): puan, sayı ve en yeni alıntılar, salt okunur. Yelp kalıcı saklamaya izin vermez: HyperLevel yalnızca son alımda gelenleri tutar. Yanıtlar biz.yelp.com üzerinden verilir.',
  'Tripadvisor Content API (API-Key, Domain in der Freigabeliste): Note, Anzahl und die fünf neuesten Bewertungen – nur lesen. Antworten im Tripadvisor Management Center.': 'Tripadvisor Content API (API key, izin listesindeki alan adı): puan, sayı ve en yeni beş değerlendirme, salt okunur. Yanıtlar Tripadvisor Management Center\'dan verilir.',
  'Für Plattformen ohne offizielle API (Jameda, Kununu, Golocal, …): CSV hochladen, einen RSS-/Atom-Feed abonnieren oder Bewertungen per Web-Hook schicken (z. B. aus Zapier/Make). Geantwortet wird auf der Plattform.': 'Resmî API\'si olmayan platformlar için (Jameda, Kununu, Golocal, …): CSV yükleyin, bir RSS/Atom akışına abone olun veya değerlendirmeleri webhook ile gönderin (örn. Zapier/Make\'ten). Yanıtlar platformda yazılır.',
  'Seiten-ID': 'Sayfa ID\'si',
  'Eine der unter Einstellungen → Kanäle verbundenen Seiten': '“Ayarlar → Kanallar” altında bağlı sayfalardan biri',
  'Domain bei Trustpilot': 'Trustpilot\'taki alan adı',
  'Business-Unit-ID (optional)': 'Business unit ID (isteğe bağlı)',
  'Wird sonst über die Domain gesucht': 'Boşsa alan adıyla aranır',
  'API-Secret (zum Antworten)': 'API secret (yanıtlamak için)',
  'Business-User (E-Mail, zum Antworten)': 'Business user (e-posta, yanıtlamak için)',
  'Passwort des Business-Users': 'Business user şifresi',
  'Profil-Link': 'Profil linki',
  'Business-ID oder Alias': 'Business ID veya alias',
  'Sprache': 'Dil',
  'Profil-Link (zum Antworten)': 'Profil linki (yanıtlamak için)',
  'RSS-/Atom-Feed (optional)': 'RSS/Atom akışı (isteğe bağlı)',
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
