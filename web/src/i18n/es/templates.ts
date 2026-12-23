import type { Catalog } from '../registry';

/**
 * Spanish – the built-in templates card on the agency's Snapshots tab (pages/SnapshotTemplates.tsx). Template names,
 * descriptions, pipeline, form and workflow names come from the server as data and stay German.
 */
export default {
  'Geladen: {forms} Formulare, {workflows} Workflows, {articles} Hilfe-Artikel, {routines} Routinen': 'Cargado: {forms} formularios, {workflows} workflows, {articles} artículos de ayuda, {routines} rutinas',
  'Nicht alles ging: {list}': 'No todo funcionó: {list}',
  'Vorlagen von {brand}': 'Plantillas de {brand}',
  'Fertige Startpakete für eine ganze Firma – mit einem Klick in einen Sub-Account geladen. Workflows kommen als Entwurf, Hilfe-Artikel als Entwurf.':
    'Paquetes de inicio listos para toda una empresa: se cargan en una subcuenta con un clic. Los workflows y los artículos de ayuda llegan como borrador.',
  'hier geladen': 'cargada aquí',
  '{pipelines} Pipelines · {forms} Formulare · {workflows} Workflows · {templates} E-Mail-Vorlagen · {articles} Hilfe-Artikel · {dashboards} Dashboard · {routines} Routinen':
    '{pipelines} pipelines · {forms} formularios · {workflows} workflows · {templates} plantillas de correo · {articles} artículos de ayuda · {dashboards} dashboard · {routines} rutinas',
  'In Sub-Account laden': 'Cargar en subcuenta',
  '„{name}“ laden': 'Cargar “{name}”',
  Abbrechen: 'Cancelar',
  'Lädt …': 'Cargando …',
  Laden: 'Cargar',
  'Fügt alles als Kopie hinzu. Bestehendes bleibt unverändert; ein leerer Sub-Account bekommt statt der Standard-Pipeline die Pipelines der Vorlage.':
    'Añade todo como copia. Lo existente no se modifica; una subcuenta vacía recibe las pipelines de la plantilla en lugar de la pipeline predeterminada.',
  'Ziel-Sub-Account': 'Subcuenta de destino',
  'Workflows gleich aktivieren (sonst als Entwurf – empfohlen, bis E-Mail-Versand und Texte geprüft sind)': 'Activar los workflows de inmediato (si no, como borrador; recomendado hasta que el envío de correo y los textos estén revisados)',
  'Diese Vorlage ist hier schon geladen – ein zweites Mal legt alles doppelt an.': 'Esta plantilla ya está cargada aquí: cargarla otra vez crea todo por duplicado.',
  Pipelines: 'Pipelines',
  Formulare: 'Formularios',
  Workflows: 'Workflows',
  'Branchen-Starterpakete': 'Paquetes de inicio por sector',
  'Ein fertiger Account für lokale Betriebe: Website, Terminkalender, Formular, Pipeline, Automationen, Nachrichten und eine Checkliste bis zum Start – auf Englisch oder Spanisch, je nach Kundensprache des Accounts.': 'Una cuenta lista para negocios locales: sitio web, calendario de citas, formulario, pipeline, automatizaciones, mensajes y una lista para empezar. En inglés o español, según el idioma de los clientes de la cuenta.',
  'Website ansehen': 'Ver sitio web',
  '„{name}“ ist geladen: Website, Kalender, Formular, {workflows} Workflows und eine Checkliste mit {n} Aufgaben.': '«{name}» está cargado: sitio web, calendario, formulario, {workflows} flujos y una lista con {n} tareas.',
} satisfies Catalog;
