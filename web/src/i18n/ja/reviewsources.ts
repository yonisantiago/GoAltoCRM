import type { Catalog } from '../registry';

/** Japanese – reviewsources. */
export default {
  '(nur Sterne)': '（星のみ）',
  'Abgerufen': '取得日時',
  'Alle Plattformen': 'すべてのプラットフォーム',
  'Ansehen': '表示',
  'Antwort veröffentlicht': '返信を公開しました',
  'Antwort': '返信',
  'Antworten': '返信',
  'Auf {platform} antworten': '{platform}で返信',
  'Bewertung je Plattform': 'プラットフォーム別の評価',
  'Bewertung': '評価',
  'Bewertungen importieren – {platform}': '口コミをインポート – {platform}',
  'Bewertungen': '口コミ',
  'CSV mit Kopfzeile: author, rating, text, date, link, id (auch deutsch: Name, Sterne, Kommentar, Datum).': 'ヘッダー行付きのCSV：author, rating, text, date, link, id（Name, Sterne, Kommentar, Datumなどドイツ語のヘッダーも使えます）。',
  'CSV-Datei wählen': 'CSVファイルを選択',
  'Diese Plattform erlaubt keine Antwort über ihre API – der Text wird kopiert, die Plattform öffnet sich.': 'このプラットフォームはAPIでの返信を許可していません。テキストがコピーされ、プラットフォームが開きます。',
  'Entwurf gespeichert': '下書きを保存しました',
  'Entwurf speichern': '下書きを保存',
  'Erst unter Einstellungen → Kanäle eine Facebook-Seite verbinden.': '先に設定 → チャネルでFacebookページを接続してください。',
  'Gesamt': '全体',
  'Import': 'インポート',
  'Importieren': 'インポート',
  'Importiert': 'インポート済み',
  'KI-Antwort vorschlagen': 'AI返信を提案',
  'Neue Bewertungen melden (Auslöser „Bewertung erhalten“)': '新しい口コミを通知（トリガー「口コミ受信」）',
  'Noch keine Bewertungen gespeichert.': '保存された口コミはまだありません。',
  'Plattform filtern': 'プラットフォームで絞り込み',
  'Plattform verbinden': 'プラットフォームを接続',
  'Plattform': 'プラットフォーム',
  'Schreibe…': '作成中…',
  'Seite wählen…': 'ページを選択…',
  'Stand': '更新日時',
  'Text kopiert – auf der Plattform einfügen': 'テキストをコピーしました。プラットフォームに貼り付けてください',
  'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – oder Jameda, Kununu & Co. per Import: alle Bewertungen an einem Ort, mit KI-Antwortentwürfen.': 'Trustpilot、Facebook、ProvenExpert、Yelp、Tripadvisor、そしてJamedaやKununuなどはインポートで。すべての口コミを1か所にまとめ、AIの返信下書きも利用できます。',
  'Verbinden': '接続',
  'Verbinde…': '接続中…',
  'Verbunden – erster Abruf: {error}': '接続しました。初回の取得：{error}',
  'Verbunden': '接続済み',
  'Web-Hook für automatische Lieferungen (POST, JSON)': '自動配信用のWebフック（POST、JSON）',
  'Weitere Plattformen': 'その他のプラットフォーム',
  'auf der Plattform': 'プラットフォーム上で',
  'aus': 'オフ',
  '{n} von 5 Sternen': '5つ星中{n}',
  '{platform} einschalten': '{platform}をオンにする',
  '{platform} jetzt abrufen': '{platform}を今すぐ取得',
  '{platform} pausieren': '{platform}を一時停止',
  '{platform} trennen': '{platform}を接続解除',
  '{platform} trennen? Die gespeicherten Bewertungen werden gelöscht.': '{platform}の接続を解除しますか？保存済みの口コミは削除されます。',
  'Öffentlich antworten': '公開で返信',
  'über die API': 'API経由',
  '… oder hier einfügen': '…またはここに貼り付け',
  'Import (CSV, RSS, Web-Hook)': 'インポート（CSV、RSS、Webフック）',
  'Eigene Anfragen': '自分の依頼',
  'Bewertungen/Empfehlungen der Seite über die Graph-API mit dem Seiten-Token aus Einstellungen → Kanäle (Berechtigung pages_read_user_content, zum Antworten pages_manage_engagement).': 'ページの評価・おすすめを、設定 → チャネルのページトークンを使ってGraph API経由で取得します（権限はpages_read_user_content、返信にはpages_manage_engagement）。',
  'Öffentliche Bewertungen über die Trustpilot Business API (API-Key). Mit API-Secret und dem Login eines Business-Users antwortet HyperLevel direkt.': 'Trustpilot Business API（APIキー）経由の公開口コミ。APIシークレットとビジネスユーザーのログイン情報があれば、HyperLevelから直接返信できます。',
  'Die ProvenExpert-API liefert Gesamtnote und Anzahl (Widget, Statistik). Einzelne Bewertungen kommen über den Import (CSV-Export von ProvenExpert); geantwortet wird auf ProvenExpert.': 'ProvenExpert APIは総合評価と件数（ウィジェット、統計）を返します。個別の口コミはインポート（ProvenExpertのCSVエクスポート）で取り込み、返信はProvenExpertで行います。',
  'Yelp Fusion API (API-Key): Note, Anzahl und die neuesten Auszüge – nur lesen. Yelp erlaubt kein dauerhaftes Speichern: HyperLevel behält nur, was der letzte Abruf geliefert hat. Antworten auf biz.yelp.com.': 'Yelp Fusion API（APIキー）：評価、件数、最新の抜粋を取得します（読み取り専用）。Yelpは保存を認めていないため、HyperLevelは直近の取得結果のみ保持します。返信はbiz.yelp.comで行います。',
  'Tripadvisor Content API (API-Key, Domain in der Freigabeliste): Note, Anzahl und die fünf neuesten Bewertungen – nur lesen. Antworten im Tripadvisor Management Center.': 'Tripadvisor Content API（APIキー、許可リストにドメインを登録）：評価、件数、最新の口コミ5件を取得します（読み取り専用）。返信はTripadvisor Management Centerで行います。',
  'Für Plattformen ohne offizielle API (Jameda, Kununu, Golocal, …): CSV hochladen, einen RSS-/Atom-Feed abonnieren oder Bewertungen per Web-Hook schicken (z. B. aus Zapier/Make). Geantwortet wird auf der Plattform.': '公式APIのないプラットフォーム（Jameda、Kununu、Golocalなど）向け：CSVのアップロード、RSS/Atomフィードの購読、またはWebフックでの口コミ送信（例：Zapier/Makeから）が使えます。返信はプラットフォーム上で行います。',
  'Seiten-ID': 'ページID',
  'Eine der unter Einstellungen → Kanäle verbundenen Seiten': '設定 → チャネルで接続したページのいずれか',
  'Domain bei Trustpilot': 'Trustpilotのドメイン',
  'Business-Unit-ID (optional)': 'ビジネスユニットID（任意）',
  'Wird sonst über die Domain gesucht': '未入力の場合はドメインで検索します',
  'API-Secret (zum Antworten)': 'APIシークレット（返信用）',
  'Business-User (E-Mail, zum Antworten)': 'ビジネスユーザー（メール、返信用）',
  'Passwort des Business-Users': 'ビジネスユーザーのパスワード',
  'Profil-Link': 'プロフィールのリンク',
  'Business-ID oder Alias': 'ビジネスIDまたはエイリアス',
  'Sprache': '言語',
  'Profil-Link (zum Antworten)': 'プロフィールのリンク（返信用）',
  'RSS-/Atom-Feed (optional)': 'RSS/Atomフィード（任意）',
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
