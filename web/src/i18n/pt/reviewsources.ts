import type { Catalog } from '../registry';

/** Brazilian Portuguese – reviewsources. */
export default {
  '(nur Sterne)': '(só estrelas)',
  'Abgerufen': 'Consultado',
  'Alle Plattformen': 'Todas as plataformas',
  'Ansehen': 'Ver',
  'Antwort veröffentlicht': 'Resposta publicada',
  'Antwort': 'Resposta',
  'Antworten': 'Responder',
  'Auf {platform} antworten': 'Responder no {platform}',
  'Bewertung je Plattform': 'Avaliação por plataforma',
  'Bewertung': 'Avaliação',
  'Bewertungen importieren – {platform}': 'Importar avaliações – {platform}',
  'Bewertungen': 'Avaliações',
  'CSV mit Kopfzeile: author, rating, text, date, link, id (auch deutsch: Name, Sterne, Kommentar, Datum).': 'CSV com cabeçalho: author, rating, text, date, link, id (também em alemão: Name, Sterne, Kommentar, Datum).',
  'CSV-Datei wählen': 'Escolher arquivo CSV',
  'Diese Plattform erlaubt keine Antwort über ihre API – der Text wird kopiert, die Plattform öffnet sich.': 'Esta plataforma não permite responder pela API – o texto é copiado e a plataforma é aberta.',
  'Entwurf gespeichert': 'Rascunho salvo',
  'Entwurf speichern': 'Salvar rascunho',
  'Erst unter Einstellungen → Kanäle eine Facebook-Seite verbinden.': 'Primeiro conecte uma página do Facebook em Configurações → Canais.',
  'Gesamt': 'Total',
  'Import': 'Importação',
  'Importieren': 'Importar',
  'Importiert': 'Importado',
  'KI-Antwort vorschlagen': 'Sugerir resposta com IA',
  'Neue Bewertungen melden (Auslöser „Bewertung erhalten“)': 'Avisar sobre novas avaliações (gatilho “Avaliação recebida”)',
  'Noch keine Bewertungen gespeichert.': 'Ainda nenhuma avaliação salva.',
  'Plattform filtern': 'Filtrar plataforma',
  'Plattform verbinden': 'Conectar plataforma',
  'Plattform': 'Plataforma',
  'Schreibe…': 'Escreva…',
  'Seite wählen…': 'Escolher página…',
  'Stand': 'Posição',
  'Text kopiert – auf der Plattform einfügen': 'Texto copiado – cole na plataforma',
  'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – oder Jameda, Kununu & Co. per Import: alle Bewertungen an einem Ort, mit KI-Antwortentwürfen.': 'Trustpilot, Facebook, ProvenExpert, Yelp, Tripadvisor – ou Jameda, Kununu & cia. por importação: todas as avaliações em um só lugar, com rascunhos de resposta da IA.',
  'Verbinden': 'Conectar',
  'Verbinde…': 'Conectando…',
  'Verbunden – erster Abruf: {error}': 'Conectado – primeira consulta: {error}',
  'Verbunden': 'Conectado',
  'Web-Hook für automatische Lieferungen (POST, JSON)': 'Webhook para entregas automáticas (POST, JSON)',
  'Weitere Plattformen': 'Outras plataformas',
  'auf der Plattform': 'na plataforma',
  'aus': 'desligado',
  '{n} von 5 Sternen': '{n} de 5 estrelas',
  '{platform} einschalten': 'Ligar {platform}',
  '{platform} jetzt abrufen': 'Consultar {platform} agora',
  '{platform} pausieren': 'Pausar {platform}',
  '{platform} trennen': 'Desconectar {platform}',
  '{platform} trennen? Die gespeicherten Bewertungen werden gelöscht.': 'Desconectar {platform}? As avaliações salvas serão excluídas.',
  'Öffentlich antworten': 'Responder publicamente',
  'über die API': 'pela API',
  '… oder hier einfügen': '… ou cole aqui',
  'Import (CSV, RSS, Web-Hook)': 'Importação (CSV, RSS, webhook)',
  'Eigene Anfragen': 'Pedidos próprios',
  'Bewertungen/Empfehlungen der Seite über die Graph-API mit dem Seiten-Token aus Einstellungen → Kanäle (Berechtigung pages_read_user_content, zum Antworten pages_manage_engagement).': 'Avaliações/recomendações da página pela Graph API com o token da página de Configurações → Canais (permissão pages_read_user_content, para responder pages_manage_engagement).',
  'Öffentliche Bewertungen über die Trustpilot Business API (API-Key). Mit API-Secret und dem Login eines Business-Users antwortet HyperLevel direkt.': 'Avaliações públicas pela Trustpilot Business API (chave de API). Com API secret e o login de um usuário business o HyperLevel responde direto.',
  'Die ProvenExpert-API liefert Gesamtnote und Anzahl (Widget, Statistik). Einzelne Bewertungen kommen über den Import (CSV-Export von ProvenExpert); geantwortet wird auf ProvenExpert.': 'A API do ProvenExpert entrega nota geral e quantidade (widget, estatística). Avaliações individuais vêm pela importação (exportação CSV do ProvenExpert); a resposta é dada no ProvenExpert.',
  'Yelp Fusion API (API-Key): Note, Anzahl und die neuesten Auszüge – nur lesen. Yelp erlaubt kein dauerhaftes Speichern: HyperLevel behält nur, was der letzte Abruf geliefert hat. Antworten auf biz.yelp.com.': 'Yelp Fusion API (chave de API): nota, quantidade e os trechos mais recentes – só leitura. O Yelp não permite armazenamento permanente: o HyperLevel guarda só o que a última consulta entregou. Respostas em biz.yelp.com.',
  'Tripadvisor Content API (API-Key, Domain in der Freigabeliste): Note, Anzahl und die fünf neuesten Bewertungen – nur lesen. Antworten im Tripadvisor Management Center.': 'Tripadvisor Content API (chave de API, domínio na lista de liberação): nota, quantidade e as cinco avaliações mais recentes – só leitura. Respostas no Tripadvisor Management Center.',
  'Für Plattformen ohne offizielle API (Jameda, Kununu, Golocal, …): CSV hochladen, einen RSS-/Atom-Feed abonnieren oder Bewertungen per Web-Hook schicken (z. B. aus Zapier/Make). Geantwortet wird auf der Plattform.': 'Para plataformas sem API oficial (Jameda, Kununu, Golocal, …): enviar um CSV, assinar um feed RSS/Atom ou mandar avaliações por webhook (p. ex. do Zapier/Make). A resposta é dada na plataforma.',
  'Seiten-ID': 'ID da página',
  'Eine der unter Einstellungen → Kanäle verbundenen Seiten': 'Uma das páginas conectadas em Configurações → Canais',
  'Domain bei Trustpilot': 'Domínio no Trustpilot',
  'Business-Unit-ID (optional)': 'ID da business unit (opcional)',
  'Wird sonst über die Domain gesucht': 'Caso contrário é buscado pelo domínio',
  'API-Secret (zum Antworten)': 'API secret (para responder)',
  'Business-User (E-Mail, zum Antworten)': 'Usuário business (e-mail, para responder)',
  'Passwort des Business-Users': 'Senha do usuário business',
  'Profil-Link': 'Link do perfil',
  'Business-ID oder Alias': 'ID ou alias do negócio',
  'Sprache': 'Idioma',
  'Profil-Link (zum Antworten)': 'Link do perfil (para responder)',
  'RSS-/Atom-Feed (optional)': 'Feed RSS/Atom (opcional)',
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
