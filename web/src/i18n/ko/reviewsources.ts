import type { Catalog } from '../registry';

/** Korean – reviewsources. */
export default {
  '(nur Sterne)': '(별점만)',
  'Abgerufen': '불러옴',
  'Alle Plattformen': '모든 플랫폼',
  'Ansehen': '보기',
  'Antwort veröffentlicht': '답글을 게시했어요',
  'Antwort': '답글',
  'Antworten': '답글',
  'Auf {platform} antworten': '{platform}에서 답글 달기',
  'Bewertung je Plattform': '플랫폼별 평점',
  'Bewertung': '평점',
  'Bewertungen importieren – {platform}': '리뷰 가져오기: {platform}',
  'Bewertungen': '리뷰',
  'CSV mit Kopfzeile: author, rating, text, date, link, id (auch deutsch: Name, Sterne, Kommentar, Datum).': '헤더 행이 있는 CSV: author, rating, text, date, link, id (독일어 헤더도 가능: Name, Sterne, Kommentar, Datum).',
  'CSV-Datei wählen': 'CSV 파일 선택',
  'Diese Plattform erlaubt keine Antwort über ihre API – der Text wird kopiert, die Plattform öffnet sich.': '이 플랫폼은 API로 답글을 달 수 없어요. 텍스트가 복사되고 플랫폼이 열려요.',
  'Entwurf gespeichert': '초안을 저장했어요',
  'Entwurf speichern': '초안 저장',
  'Erst unter Einstellungen → Kanäle eine Facebook-Seite verbinden.': '먼저 설정 → 채널에서 Facebook 페이지를 연결해 주세요.',
  'Gesamt': '전체',
  'Import': '가져오기',
  'Importieren': '가져오기',
  'Importiert': '가져옴',
  'KI-Antwort vorschlagen': 'AI 답글 제안',
  'Neue Bewertungen melden (Auslöser „Bewertung erhalten“)': '새 리뷰 알림 (트리거 “리뷰 접수됨”)',
  'Noch keine Bewertungen gespeichert.': '저장된 리뷰가 아직 없어요.',
  'Plattform filtern': '플랫폼 필터',
  'Plattform verbinden': '플랫폼 연결',
  'Plattform': '플랫폼',
  'Schreibe…': '작성 중…',
  'Seite wählen…': '페이지 선택…',
  'Stand': '기준',
  'Text kopiert – auf der Plattform einfügen': '텍스트를 복사했어요. 플랫폼에 붙여넣어 주세요',
  'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – oder Jameda, Kununu & Co. per Import: alle Bewertungen an einem Ort, mit KI-Antwortentwürfen.': 'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor, 그리고 Jameda, Kununu 등은 가져오기로 연결해요. 모든 리뷰를 한곳에서 보고 AI 답글 초안도 받아요.',
  'Verbinden': '연결',
  'Verbinde…': '연결 중…',
  'Verbunden – erster Abruf: {error}': '연결했어요. 첫 불러오기: {error}',
  'Verbunden': '연결됨',
  'Web-Hook für automatische Lieferungen (POST, JSON)': '자동 전달용 웹훅 (POST, JSON)',
  'Weitere Plattformen': '더 많은 플랫폼',
  'auf der Plattform': '플랫폼에서',
  'aus': '꺼짐',
  '{n} von 5 Sternen': '별 5개 중 {n}개',
  '{platform} einschalten': '{platform} 켜기',
  '{platform} jetzt abrufen': '{platform} 지금 불러오기',
  '{platform} pausieren': '{platform} 일시중지',
  '{platform} trennen': '{platform} 연결 해제',
  '{platform} trennen? Die gespeicherten Bewertungen werden gelöscht.': '{platform} 연결을 해제할까요? 저장된 리뷰가 삭제돼요.',
  'Öffentlich antworten': '공개 답글',
  'über die API': 'API로',
  '… oder hier einfügen': '… 또는 여기에 붙여넣기',
  'Import (CSV, RSS, Web-Hook)': '가져오기 (CSV, RSS, 웹훅)',
  'Eigene Anfragen': '내 요청',
  'Bewertungen/Empfehlungen der Seite über die Graph-API mit dem Seiten-Token aus Einstellungen → Kanäle (Berechtigung pages_read_user_content, zum Antworten pages_manage_engagement).': '설정 → 채널의 페이지 토큰으로 Graph API를 통해 페이지의 평점/추천을 불러와요 (권한 pages_read_user_content, 답글은 pages_manage_engagement).',
  'Öffentliche Bewertungen über die Trustpilot Business API (API-Key). Mit API-Secret und dem Login eines Business-Users antwortet HyperLevel direkt.': 'Trustpilot Business API(API 키)로 공개 리뷰를 불러와요. API 시크릿과 비즈니스 사용자 로그인을 입력하면 HyperLevel이 바로 답글을 달아요.',
  'Die ProvenExpert-API liefert Gesamtnote und Anzahl (Widget, Statistik). Einzelne Bewertungen kommen über den Import (CSV-Export von ProvenExpert); geantwortet wird auf ProvenExpert.': 'ProvenExpert API는 전체 평점과 개수(위젯, 통계)를 제공해요. 개별 리뷰는 가져오기(ProvenExpert의 CSV 내보내기)로 들어오고, 답글은 ProvenExpert에서 작성해요.',
  'Yelp Fusion API (API-Key): Note, Anzahl und die neuesten Auszüge – nur lesen. Yelp erlaubt kein dauerhaftes Speichern: HyperLevel behält nur, was der letzte Abruf geliefert hat. Antworten auf biz.yelp.com.': 'Yelp Fusion API(API 키): 평점, 개수, 최신 발췌문을 읽기 전용으로 불러와요. Yelp는 영구 저장을 허용하지 않아서 HyperLevel은 마지막 불러오기 결과만 보관해요. 답글은 biz.yelp.com에서 달아요.',
  'Tripadvisor Content API (API-Key, Domain in der Freigabeliste): Note, Anzahl und die fünf neuesten Bewertungen – nur lesen. Antworten im Tripadvisor Management Center.': 'Tripadvisor Content API(API 키, 허용 목록에 도메인 등록): 평점, 개수, 최신 리뷰 5개를 읽기 전용으로 불러와요. 답글은 Tripadvisor Management Center에서 달아요.',
  'Für Plattformen ohne offizielle API (Jameda, Kununu, Golocal, …): CSV hochladen, einen RSS-/Atom-Feed abonnieren oder Bewertungen per Web-Hook schicken (z. B. aus Zapier/Make). Geantwortet wird auf der Plattform.': '공식 API가 없는 플랫폼(Jameda, Kununu, Golocal 등)용: CSV를 업로드하거나, RSS/Atom 피드를 구독하거나, 웹훅으로 리뷰를 보내요(예: Zapier/Make). 답글은 해당 플랫폼에서 작성해요.',
  'Seiten-ID': '페이지 ID',
  'Eine der unter Einstellungen → Kanäle verbundenen Seiten': '설정 → 채널에 연결된 페이지 중 하나',
  'Domain bei Trustpilot': 'Trustpilot 도메인',
  'Business-Unit-ID (optional)': '비즈니스 유닛 ID (선택 사항)',
  'Wird sonst über die Domain gesucht': '없으면 도메인으로 검색해요',
  'API-Secret (zum Antworten)': 'API 시크릿 (답글용)',
  'Business-User (E-Mail, zum Antworten)': '비즈니스 사용자 (이메일, 답글용)',
  'Passwort des Business-Users': '비즈니스 사용자 비밀번호',
  'Profil-Link': '프로필 링크',
  'Business-ID oder Alias': '비즈니스 ID 또는 별칭',
  'Sprache': '언어',
  'Profil-Link (zum Antworten)': '프로필 링크 (답글용)',
  'RSS-/Atom-Feed (optional)': 'RSS/Atom 피드 (선택 사항)',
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
