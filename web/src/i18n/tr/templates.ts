import type { Catalog } from '../registry';

/** Turkish – templates. */
export default {
  'Geladen: {forms} Formulare, {workflows} Workflows, {articles} Hilfe-Artikel, {routines} Routinen': 'Yüklendi: {forms} form, {workflows} iş akışı, {articles} yardım makalesi, {routines} rutin',
  'Nicht alles ging: {list}': 'Bazı şeyler yapılamadı: {list}',
  'Vorlagen von {brand}': '{brand} şablonları',
  'Fertige Startpakete für eine ganze Firma – mit einem Klick in einen Sub-Account geladen. Workflows kommen als Entwurf, Hilfe-Artikel als Entwurf.': 'Bütün bir firma için hazır başlangıç paketleri; tek tıkla bir alt hesaba yüklenir. İş akışları ve yardım makaleleri taslak olarak gelir.',
  'hier geladen': 'burada yüklü',
  '{pipelines} Pipelines · {forms} Formulare · {workflows} Workflows · {templates} E-Mail-Vorlagen · {articles} Hilfe-Artikel · {dashboards} Dashboard · {routines} Routinen': '{pipelines} pipeline · {forms} form · {workflows} iş akışı · {templates} e-posta şablonu · {articles} yardım makalesi · {dashboards} gösterge paneli · {routines} rutin',
  'In Sub-Account laden': 'Alt hesaba yükle',
  '„{name}“ laden': 'Yükle: “{name}”',
  'Abbrechen': 'Vazgeç',
  'Lädt …': 'Yükleniyor …',
  'Laden': 'Yükle',
  'Ziel-Sub-Account': 'Hedef alt hesap',
  'Workflows gleich aktivieren (sonst als Entwurf – empfohlen, bis E-Mail-Versand und Texte geprüft sind)': 'İş akışlarını hemen etkinleştir (aksi halde taslak kalır; e-posta gönderimi ve metinler kontrol edilene kadar önerilir)',
  'Diese Vorlage ist hier schon geladen – ein zweites Mal legt alles doppelt an.': 'Bu şablon burada zaten yüklü; ikinci kez yüklemek her şeyi çift oluşturur.',
  'Pipelines': 'Pipeline\'lar',
  'Formulare': 'Formlar',
  'Workflows': 'İş akışları',
  'Fügt alles als Kopie hinzu. Bestehendes bleibt unverändert; ein leerer Sub-Account bekommt statt der Standard-Pipeline die Pipelines der Vorlage.': 'Adds everything as a copy. Nothing existing is changed; an empty sub-account gets the template’s pipelines instead of the default pipeline.', // en
  'Branchen-Starterpakete': 'Industry starter kits', // en
  'Ein fertiger Account für lokale Betriebe: Website, Terminkalender, Formular, Pipeline, Automationen, Nachrichten und eine Checkliste bis zum Start – auf Englisch oder Spanisch, je nach Kundensprache des Accounts.': 'A ready-made account for local businesses: website, booking calendar, form, pipeline, automations, messages and a go-live checklist. English or Spanish, depending on the account’s customer language.', // en
  'Website ansehen': 'Preview website', // en
  '„{name}“ ist geladen: Website, Kalender, Formular, {workflows} Workflows und eine Checkliste mit {n} Aufgaben.': '“{name}” is loaded: website, calendar, form, {workflows} workflows and a checklist with {n} tasks.', // en
} satisfies Catalog;
