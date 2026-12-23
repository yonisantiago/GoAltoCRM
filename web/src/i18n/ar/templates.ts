import type { Catalog } from '../registry';

/** Arabic – templates. */
export default {
  'Geladen: {forms} Formulare, {workflows} Workflows, {articles} Hilfe-Artikel, {routines} Routinen': 'تم التحميل: {forms} نموذج، {workflows} عملية سير عمل، {articles} مقال مساعدة، {routines} روتين',
  'Nicht alles ging: {list}': 'لم ينجح كل شيء: {list}',
  'Vorlagen von {brand}': 'قوالب من {brand}',
  'Fertige Startpakete für eine ganze Firma – mit einem Klick in einen Sub-Account geladen. Workflows kommen als Entwurf, Hilfe-Artikel als Entwurf.': 'حزم بداية جاهزة لشركة كاملة، تُحمَّل في حساب فرعي بنقرة واحدة. تصل عمليات سير العمل ومقالات المساعدة كمسودات.',
  'hier geladen': 'تم التحميل هنا',
  '{pipelines} Pipelines · {forms} Formulare · {workflows} Workflows · {templates} E-Mail-Vorlagen · {articles} Hilfe-Artikel · {dashboards} Dashboard · {routines} Routinen': '{pipelines} مسار مبيعات · {forms} نموذج · {workflows} عملية سير عمل · {templates} قالب بريد إلكتروني · {articles} مقال مساعدة · {dashboards} لوحة معلومات · {routines} روتين',
  'In Sub-Account laden': 'تحميل في حساب فرعي',
  '„{name}“ laden': 'تحميل «{name}»',
  'Abbrechen': 'إلغاء',
  'Lädt …': 'جارٍ التحميل…',
  'Laden': 'تحميل',
  'Ziel-Sub-Account': 'الحساب الفرعي المستهدف',
  'Workflows gleich aktivieren (sonst als Entwurf – empfohlen, bis E-Mail-Versand und Texte geprüft sind)': 'تفعيل عمليات سير العمل فورًا (وإلا فتكون مسودات، وهذا موصى به حتى تتم مراجعة إرسال البريد الإلكتروني والنصوص)',
  'Diese Vorlage ist hier schon geladen – ein zweites Mal legt alles doppelt an.': 'هذا القالب محمّل هنا بالفعل، وتحميله مرة ثانية ينشئ كل شيء مرتين.',
  'Pipelines': 'مسارات المبيعات',
  'Formulare': 'النماذج',
  'Workflows': 'عمليات سير العمل',
  'Fügt alles als Kopie hinzu. Bestehendes bleibt unverändert; ein leerer Sub-Account bekommt statt der Standard-Pipeline die Pipelines der Vorlage.': 'Adds everything as a copy. Nothing existing is changed; an empty sub-account gets the template’s pipelines instead of the default pipeline.', // en
  'Branchen-Starterpakete': 'Industry starter kits', // en
  'Ein fertiger Account für lokale Betriebe: Website, Terminkalender, Formular, Pipeline, Automationen, Nachrichten und eine Checkliste bis zum Start – auf Englisch oder Spanisch, je nach Kundensprache des Accounts.': 'A ready-made account for local businesses: website, booking calendar, form, pipeline, automations, messages and a go-live checklist. English or Spanish, depending on the account’s customer language.', // en
  'Website ansehen': 'Preview website', // en
  '„{name}“ ist geladen: Website, Kalender, Formular, {workflows} Workflows und eine Checkliste mit {n} Aufgaben.': '“{name}” is loaded: website, calendar, form, {workflows} workflows and a checklist with {n} tasks.', // en
} satisfies Catalog;
