import { contentLang } from '../core/region.js';

/**
 * The texts of the academy's practice company (server/modules/academy.ts → seedSandbox): German, English, Spanish. Whole texts
 * only; values the API knows by name (priority, status) are not in here.
 */
const T: [string, string, string][] = [
  ['Übungs-Firma (Akademie)', 'Practice company (academy)', 'Empresa de práctica (academia)'],
  ['Übung', 'Practice', 'Práctica'],
  ['Spielwiese der Akademie – keine echten Kunden, alles darf ausprobiert werden.', 'The academy’s playground – no real customers, feel free to try everything.', 'El espacio de práctica de la academia: sin clientes reales, prueba todo con libertad.'],
  ['Diese Firma hat die Akademie angelegt. Alle Kontakte, Deals und Rechnungen sind erfunden (…@example.com). E-Mails und SMS werden hier nur gespeichert, nie verschickt. Du kannst sie in der Akademie jederzeit wieder löschen.', 'The academy created this company. All contacts, deals and invoices are made up (…@example.com). Emails and texts are only stored here, never sent. You can delete it in the academy at any time.', 'La academia creó esta empresa. Todos los contactos, negocios y facturas son inventados (…@example.com). Los correos y SMS solo se guardan aquí, nunca se envían. Puedes borrarla en la academia cuando quieras.'],
  ['Bäckerei Beispiel', 'Example Bakery', 'Panadería Ejemplo'],
  ['Neukunde', 'New customer', 'Cliente nuevo'],
  ['Muster & Söhne GmbH', 'Sample & Sons LLC', 'Muestra e Hijos LLC'],
  ['Interessent', 'Prospect', 'Interesado'],
  ['Empfehlung', 'Referral', 'Recomendación'],
  ['Demo Immobilien', 'Demo Realty', 'Demo Inmobiliaria'],
  ['Formular', 'Form', 'Formulario'],
  ['Übung Handwerk', 'Practice Contractors', 'Práctica Contratistas'],
  ['Messe', 'Trade show', 'Feria'],
  ['Fiktiv Coaching', 'Fictional Coaching', 'Coaching Ficticio'],
  ['Live-Chat', 'Live chat', 'Chat en vivo'],
  ['Beispiel', 'Example', 'Ejemplo'],
  ['Muster', 'Sample', 'Muestra'],
  ['Probe', 'Tryout', 'Prueba'],
  ['Fiktiv', 'Fictional', 'Ficticio'],
  ['Platzhalter', 'Placeholder', 'Provisional'],
  ['Möchte im Frühjahr eine neue Website. Ruft am liebsten vormittags an. (Übungsnotiz)', 'Wants a new website in spring. Prefers calls in the morning. (Practice note)', 'Quiere un sitio web nuevo en primavera. Prefiere llamadas por la mañana. (Nota de práctica)'],
  ['Website-Relaunch', 'Website relaunch', 'Relanzamiento del sitio web'],
  ['Logo + Visitenkarten', 'Logo + business cards', 'Logo + tarjetas de presentación'],
  ['Social-Media-Betreuung (12 Monate)', 'Social media management (12 months)', 'Gestión de redes sociales (12 meses)'],
  ['Online-Shop', 'Online store', 'Tienda en línea'],
  ['Angebot an Ben Muster schicken', 'Send the quote to Ben', 'Enviar la cotización a Ben'],
  ['Clara wegen Logo-Entwürfen anrufen', 'Call Clara about the logo drafts', 'Llamar a Clara por los bocetos del logo'],
  ['Newsletter für nächsten Monat vorbereiten', 'Prepare next month’s newsletter', 'Preparar el boletín del próximo mes'],
  ['Erstgespräch (Übung)', 'Intro call (practice)', 'Primera llamada (práctica)'],
  ['Kostenloses Kennenlernen – 30 Minuten per Telefon oder Video.', 'Free intro – 30 minutes by phone or video.', 'Primera charla gratis: 30 minutos por teléfono o video.'],
  ['Übungstermin', 'Practice appointment', 'Cita de práctica'],
  ['Kontaktformular (Übung)', 'Contact form (practice)', 'Formulario de contacto (práctica)'],
  ['Übungs-Website', 'Practice website', 'Sitio web de práctica'],
  ['Beratungspaket', 'Consulting package', 'Paquete de asesoría'],
  ['3 Stunden Beratung inkl. Protokoll', '3 hours of consulting with written notes', '3 horas de asesoría con notas por escrito'],
  ['Website-Check', 'Website check', 'Revisión del sitio web'],
  ['Kurzer Check von Technik, Texten und SEO', 'Quick check of technology, texts and SEO', 'Revisión rápida de tecnología, textos y SEO'],
  ['Beratung (Übung)', 'Consulting (practice)', 'Asesoría (práctica)'],
  ['Kundenschulung (Übung)', 'Customer training (practice)', 'Capacitación de clientes (práctica)'],
  ['Übungs-Community', 'Practice community', 'Comunidad de práctica'],
  ['Zum Ausprobieren – hier schreibt niemand Echtes.', 'For trying things out – nobody real writes here.', 'Para probar: aquí no escribe nadie real.'],
  ['Dienstleistungsvertrag (Übung)', 'Service agreement (practice)', 'Contrato de servicios (práctica)'],
  ['# Dienstleistungsvertrag\n\nZwischen {{location.name}} und {{contact.first_name}} {{contact.last_name}}.\n\n## Leistung\nBeratung wie besprochen.\n\nOrt, Datum: ________________', '# Service agreement\n\nBetween {{location.name}} and {{contact.first_name}} {{contact.last_name}}.\n\n## Services\nConsulting as discussed.\n\nPlace, date: ________________', '# Contrato de servicios\n\nEntre {{location.name}} y {{contact.first_name}} {{contact.last_name}}.\n\n## Servicios\nAsesoría según lo acordado.\n\nLugar y fecha: ________________'],
  ['Newsletter Herbst (Übung)', 'Fall newsletter (practice)', 'Boletín de otoño (práctica)'],
  ['Neuigkeiten aus der Übungs-Firma', 'News from the practice company', 'Novedades de la empresa de práctica'],
  ['Hallo {{contact.first_name|du}},\n\nhier sind unsere Neuigkeiten …', 'Hi {{contact.first_name|there}},\n\nhere is our news …', 'Hola {{contact.first_name|}},\n\nestas son nuestras novedades …'],
  ['Willkommens-Strecke (Übung)', 'Welcome series (practice)', 'Serie de bienvenida (práctica)'],
  ['Willkommen!', 'Welcome!', '¡Te damos la bienvenida!'],
  ['Hallo David, schön, dass du da bist. (Übungsnachricht – wird nicht verschickt.)', 'Hi David, great to have you here. (Practice message – it is not sent.)', 'Hola David, qué gusto tenerte aquí. (Mensaje de práctica: no se envía.)'],
  ['Rechnung nicht angekommen (Übung)', 'Invoice did not arrive (practice)', 'No llegó la factura (práctica)'],
  ['Hallo, die letzte Rechnung ist bei mir nicht angekommen. Können Sie sie noch einmal schicken?', 'Hi, I did not get the last invoice. Could you send it again?', 'Hola, no me llegó la última factura. ¿Pueden enviarla otra vez?'],
  ['Frage zu den Logo-Entwürfen (Übung)', 'Question about the logo drafts (practice)', 'Pregunta sobre los bocetos del logo (práctica)'],
  ['Kann ich die Entwürfe auch als PDF bekommen?', 'Can I get the drafts as a PDF too?', '¿Puedo recibir los bocetos también en PDF?'],
  ['Erste Schritte (Übung)', 'First steps (practice)', 'Primeros pasos (práctica)'],
  ['Antworten auf die häufigsten Fragen.', 'Answers to the most common questions.', 'Respuestas a las preguntas más comunes.'],
  ['So buchst du einen Termin (Übung)', 'How to book an appointment (practice)', 'Cómo reservar una cita (práctica)'],
  ['Termin', 'Appointment', 'Cita'],
  ['Buchung', 'Booking', 'Reserva'],
  ['## Termin buchen\n\n1. Öffne unsere Buchungsseite.\n2. Wähle einen freien Termin.\n3. Trag Name und E-Mail ein – fertig.\n\n> Du bekommst sofort eine Bestätigung per E-Mail.', '## Book an appointment\n\n1. Open our booking page.\n2. Pick a free time.\n3. Enter your name and email – done.\n\n> You get a confirmation by email right away.', '## Reservar una cita\n\n1. Abre nuestra página de reservas.\n2. Elige un horario libre.\n3. Escribe tu nombre y correo, y listo.\n\n> Recibes una confirmación por correo de inmediato.'],
  ['Entscheider', 'Decision maker', 'Quien decide'],
  ['Rechnungsempfänger', 'Billing contact', 'Contacto de facturación'],
  ['Projekt', 'Project', 'Proyecto'],
  ['Projekte', 'Projects', 'Proyectos'],
  ['Kundenprojekte (Übung)', 'Customer projects (practice)', 'Proyectos de clientes (práctica)'],
  ['Angebot', 'Quote', 'Cotización'],
  ['Läuft', 'Running', 'En curso'],
  ['Fertig', 'Done', 'Terminado'],
  ['Website-Relaunch Muster', 'Website relaunch for Sample', 'Relanzamiento web de Muestra'],
  ['Social Media Demo Immobilien', 'Social media for Demo Realty', 'Redes sociales de Demo Inmobiliaria'],
  ['Lead-Score (Übung)', 'Lead score (practice)', 'Puntuación de leads (práctica)'],
];
const DICT = new Map(T.map(([de, en, es]) => [de, { en, es }]));

/** Every known text in `value`, also inside objects and lists, in the language new sub-accounts start with. */
export function sandboxText<V>(value: V): V {
  const lang = contentLang();
  if (lang === 'de') return value;
  const walk = (v: unknown): unknown =>
    typeof v === 'string' ? (DICT.get(v)?.[lang] ?? v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  return walk(value) as V;
}
