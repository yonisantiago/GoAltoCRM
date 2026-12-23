import type { ContentLang } from '../core/region.js';
import type { BuiltinTemplate } from './hq-template.js';
import { KITS, type KitSpec, type T } from './industry-kits-data.js';
import { benefits, calendarBlock, contact, ctaBand, faq, formBlock, heroCenter, legalPages, row, section, col, steps as stepsBlock, type SiteTemplate } from './site-templates-kit.js';
import type { SnapshotData } from './snapshots.js';

/**
 * Industry starter kits: a whole account for a local business – sales pipeline, booking calendar, inquiry form, automations,
 * message templates, website, dashboard and a setup checklist – in English or Spanish. The content per industry is in
 * industry-kits-data.ts; everything else is the same proven frame for all of them. Loaded by modules/hq-template.ts.
 * `{{kit.book_url}}` in a message becomes the address of the new calendar when the kit is loaded.
 */
export type KitLang = 'en' | 'es';
const KIT = 'kit-';

/** The website of a kit as a template of the site builder (not listed in the gallery): `kit-<key>-<lang>`. */
export function kitSite(id: string): SiteTemplate | undefined {
  const m = /^kit-([a-z-]+)-(en|es)$/.exec(id);
  const k = m && KITS.find((x) => x.key === m[1]);
  return k ? site(k, m![2] as KitLang) : undefined;
}

function site(k: KitSpec, lang: KitLang): SiteTemplate {
  const t = (v: T) => v[lang === 'es' ? 1 : 0];
  const s = (en: string, es: string) => t([en, es]);
  const book = s('book', 'agendar');
  const cont = s('contact', 'contacto');
  return {
    id: `${KIT}${k.key}-${lang}`,
    name: t(k.name),
    category: 'Handwerk & Lokal',
    kind: 'website',
    description: t(k.description),
    tags: [],
    tokens: { colors: { brand: k.colors.brand, accent: k.colors.accent, surface: k.colors.surface } },
    header: { cta_text: t(k.calendar.name), cta_url: book, sticky: true },
    menu: [[s('Home', 'Inicio'), 'home'], [t(k.cta), cont], [t(k.calendar.name), book]],
    footer: { text: '© {{firma}}' },
    needs: ['form', 'calendar'],
    form: 'contact',
    legal: ['impressum', 'datenschutz'],
    pages: [
      {
        name: s('Home', 'Inicio'),
        slug: 'home',
        seo: { title: `{{firma}} – ${t(k.name)}`, description: t(k.lead) },
        blocks: [
          heroCenter({ eyebrow: '{{firma}}', title: t(k.hero), lead: t(k.lead), primary: [t(k.calendar.name), `page:${book}`], secondary: [t(k.cta), `page:${cont}`], bg: 'token:surface' }),
          benefits(t(k.servicesTitle), k.services.map(([icon, a, b]) => [icon, t(a), t(b)])),
          stepsBlock(s('How it works', 'Cómo funciona'), k.steps.map(([a, b]) => [t(a), t(b)])),
          faq(k.faq.map(([q, a]) => [t(q), t(a)]), s('Common questions', 'Preguntas frecuentes')),
          ctaBand(t(k.cta), s('It only takes a minute.', 'Solo toma un minuto.'), [t(k.cta), `page:${cont}`]),
        ],
      },
      { name: t(k.cta), slug: cont, seo: { title: `${t(k.cta)} – {{firma}}` }, blocks: [contact(t(k.cta), s('**{{firma}}**\n\nWe answer on business days, usually within a day.', '**{{firma}}**\n\nRespondemos en días hábiles, normalmente en un día.'), formBlock(''))] },
      { name: t(k.calendar.name), slug: book, seo: { title: `${t(k.calendar.name)} – {{firma}}` }, blocks: [heroCenter({ title: t(k.calendar.name), lead: t(k.calendar.text), pad: 56 }), section(row([col(12, [calendarBlock()])]), { width: 'narrow', pad_y: 24 })] },
      ...legalPages(),
    ],
  };
}

const HOURS: [string, string][] = [['09:00', '17:00']];

export function buildKit(k: KitSpec, lang: KitLang): BuiltinTemplate {
  const t = (v: T) => v[lang === 'es' ? 1 : 0];
  const s = (en: string, es: string) => t([en, es]);
  let n = 0;
  const step = (type: string, o: Record<string, unknown>) => ({ id: `k${++n}`, type, ...o });
  const wait = (amount: number, unit: 'minutes' | 'hours' | 'days') => step('wait', { amount, unit });
  const tag = (...tags: string[]) => step('add_tag', { tags });
  const PIPE = 'p-main';
  const stageId = (i: number) => `st-${i + 1}`;
  const stage = (i: number) => step('move_opportunity', { pipeline_id: PIPE, stage_id: stageId(i), create_if_missing: true });
  /** Ends the sequence as soon as the contact has booked or is a customer. */
  const stopIf = (tagName: string) => step('goal', { conditions: [{ field: 'tag', op: 'has', value: tagName }], match: 'all' });
  const hi = s('Hi {{contact.first_name|there}},', 'Hola {{contact.first_name|}}:');
  const bye = '{{location.name}}';
  const mail = (text: string, book = true) => `${hi}\n\n${text}${book ? `\n\n${s('Pick a time here:', 'Elige una hora aquí:')} {{kit.book_url}}` : ''}\n\n${s('Thank you,', 'Gracias,')}\n${bye}`;
  const BOOKED = s('booked', 'agendado');
  const CUSTOMER = s('customer', 'cliente');
  const LEAD = 'lead';
  const flow = (id: string, name: string, type: string, config: Record<string, unknown>, steps: any[], settings: Record<string, unknown> = {}) => ({ id, name, status: 'active', trigger: { type, config }, steps, settings });
  const FORM = 'f-main';
  const CAL = 'c-main';
  const field = (id: string, type: string, label: string, name: string, required = false, extra: Record<string, unknown> = {}) => ({ id, type, label, name, required, options: [], ...extra });
  const options = k.ask.options.map(t);

  const thanks = mail(s('Thanks for getting in touch. We’ve received your message and will get back to you within one business day.', 'Gracias por escribirnos. Recibimos tu mensaje y te responderemos en un día hábil.') + '\n\n' + s('If you’d rather not wait, you can choose a time yourself.', 'Si prefieres no esperar, puedes elegir una hora tú mismo.'));
  const follow1 = mail(s('Just checking that you got our message. Is there anything we can answer for you?', 'Solo queremos saber si recibiste nuestro mensaje. ¿Hay algo que podamos aclarar?'));
  const follow2 = mail(s('We don’t want to fill your inbox, so this is our last note for now. When you’re ready, we’re here.', 'No queremos llenar tu correo, así que este es el último mensaje por ahora. Cuando quieras, aquí estamos.'));
  const missed = s('Hi, this is {{location.name}}. Sorry we missed your call. How can we help? You can reply here or book a time: {{kit.book_url}} Reply STOP to opt out.', 'Hola, somos {{location.name}}. Perdón por no contestar tu llamada. ¿En qué te ayudamos? Responde aquí o elige una hora: {{kit.book_url}} Responde STOP para no recibir mensajes.');

  const workflows: SnapshotData['workflows'] = [
    flow('w-new', s('1. New inquiry: reply and follow up', '1. Consulta nueva: respuesta y seguimiento'), 'form.submitted', { form_id: FORM }, [
      tag(LEAD),
      stage(0),
      step('send_email', { purpose: 'transactional', subject: s('We got your message', 'Recibimos tu mensaje'), body: thanks }),
      step('notify', { subject: s('New inquiry: {{contact.name}}', 'Consulta nueva: {{contact.name}}'), body: '{{contact.name}} · {{contact.phone}} · {{contact.email}}' }),
      step('create_task', { title: s('Call {{contact.name}}', 'Llamar a {{contact.name}}'), description: s('The sooner you call, the more likely they are still looking.', 'Cuanto antes llames, más probable es que sigan buscando.'), due_in_days: 0 }),
      wait(1, 'days'),
      stopIf(BOOKED),
      step('send_email', { subject: s('Any questions?', '¿Tienes preguntas?'), body: follow1 }),
      wait(4, 'days'),
      stopIf(BOOKED),
      step('send_email', { subject: s('We’re here when you’re ready', 'Aquí estamos cuando quieras'), body: follow2 }),
    ]),
    flow('w-missed', s('2. Missed call: text back', '2. Llamada perdida: responder por SMS'), 'call.missed', {}, [step('send_sms', { purpose: 'transactional', body: missed }), step('create_task', { title: s('Call back: {{contact.name}} ({{contact.phone}})', 'Devolver llamada: {{contact.name}} ({{contact.phone}})'), due_in_days: 0 })], { allow_reentry: true }),
    flow('w-booked', s('3. Booked: update the pipeline and tell the team', '3. Reserva: actualizar etapa y avisar al equipo'), 'appointment.booked', { calendar_id: CAL }, [
      tag(BOOKED),
      ...(k.pipeline.booked ? [stage(k.pipeline.booked)] : []),
      step('notify', { subject: s('New booking: {{contact.name}}', 'Reserva nueva: {{contact.name}}'), body: '{{calendar.name}} · {{appointment.start_text}}' }),
    ], { allow_reentry: true }),
    flow('w-noshow', s('4. No-show: invite to rebook', '4. No vino: invitar a reagendar'), 'appointment.status_changed', { calendar_id: CAL, status: 'noshow' }, [
      step('remove_tag', { tags: [BOOKED] }),
      step('send_email', { purpose: 'transactional', subject: s('Sorry we missed you', 'Sentimos no haberte visto'), body: mail(s('We had you down for today and missed you. No problem, things come up.', 'Te esperábamos hoy y no coincidimos. No pasa nada, son cosas que ocurren.')) }),
      wait(2, 'days'),
      stopIf(BOOKED),
      step('create_task', { title: s('Call {{contact.name}} about a new time', 'Llamar a {{contact.name}} para una nueva hora'), due_in_days: 0 }),
    ], { allow_reentry: true }),
    ...(k.pipeline.quote !== undefined
      ? [flow('w-quote', s(`5. ${t(k.pipeline.stages[k.pipeline.quote])}: follow up`, `5. ${t(k.pipeline.stages[k.pipeline.quote])}: seguimiento`), 'opportunity.stage_changed', { pipeline_id: PIPE, stage_id: stageId(k.pipeline.quote) }, [
          wait(2, 'days'),
          stopIf(CUSTOMER),
          step('send_email', { purpose: 'transactional', subject: s('Questions about what we sent you?', '¿Dudas sobre lo que te enviamos?'), body: mail(s('Did everything we sent you make sense? If something is unclear or you’d like a change, just reply to this email.', '¿Quedó claro todo lo que te enviamos? Si tienes dudas o quieres cambiar algo, responde a este correo.'), false) }),
          wait(4, 'days'),
          stopIf(CUSTOMER),
          step('create_task', { title: s('Call {{contact.name}} about the quote', 'Llamar a {{contact.name}} por el presupuesto'), due_in_days: 0 }),
        ])]
      : []),
    flow('w-done', s(`6. ${t(k.pipeline.stages[k.pipeline.done])}: ask for a review, then stay in touch`, `6. ${t(k.pipeline.stages[k.pipeline.done])}: pedir reseña y mantener contacto`), 'opportunity.stage_changed', { pipeline_id: PIPE, stage_id: stageId(k.pipeline.done) }, [
      tag(CUSTOMER),
      step('remove_tag', { tags: [LEAD, BOOKED] }),
      wait(1, 'days'),
      step('review_request', { channel: 'email' }),
      wait(k.again.days, 'days'),
      step('send_email', { subject: t(k.again.subject), body: mail(t(k.again.body)) }),
    ], { allow_reentry: true }),
  ];

  const tpl = (name: string, subject: string, body: string) => ({ name, channel: 'email', subject, body, is_html: 0 });
  const sms = (name: string, body: string) => ({ name, channel: 'sms', subject: '', body, is_html: 0 });
  const snapshot: SnapshotData = {
    version: 1,
    custom_fields: [{ key: k.ask.key, label: t(k.ask.label), type: 'select', options, position: 0 }],
    tags: [LEAD, BOOKED, CUSTOMER],
    pipelines: [{ id: PIPE, name: t(k.pipeline.name), stages: k.pipeline.stages.map((x, i) => ({ id: stageId(i), name: t(x) })) }],
    calendars: [
      {
        id: CAL,
        name: t(k.calendar.name),
        slug: k.calendar.name[0],
        description: t(k.calendar.text),
        duration: k.calendar.minutes,
        interval: k.calendar.minutes > 60 ? 60 : 30,
        buffer: 0,
        min_notice: 240,
        max_days: 60,
        availability: { mon: HOURS, tue: HOURS, wed: HOURS, thu: HOURS, fri: HOURS },
        color: k.colors.brand,
        active: 1,
        settings: {
          reminder_hours: 24,
          reminder_subject: s('Reminder: {{calendar.name}} on {{appointment.start_text}}', 'Recordatorio: {{calendar.name}}, {{appointment.start_text}}'),
          reminder_body: `${hi}\n\n${s('A quick reminder of your appointment on {{appointment.start_text}}.', 'Te recordamos tu cita: {{appointment.start_text}}.')}\n\n${s('Need to change or cancel it?', '¿Necesitas cambiarla o cancelarla?')} {{appointment.manage_url}}\n\n${bye}`,
        },
      },
    ],
    forms: [
      {
        id: FORM,
        name: t(k.cta),
        kind: 'form',
        fields: [
          field('f1', 'text', s('First name', 'Nombre'), 'first_name', true),
          field('f2', 'text', s('Last name', 'Apellido'), 'last_name'),
          field('f3', 'phone', s('Phone', 'Teléfono'), 'phone', true),
          field('f4', 'email', s('Email', 'Correo electrónico'), 'email', true),
          field('f5', 'select', t(k.ask.label), `custom.${k.ask.key}`, false, { options }),
          field('f6', 'textarea', t(k.message), 'message'),
          field('f9', 'consent', s('I agree that my details are used to answer my request, as described in the privacy policy.', 'Acepto que mis datos se usen para responder a mi solicitud, según la política de privacidad.'), 'consent', true),
        ],
        settings: { title: t(k.cta), submit_text: s('Send', 'Enviar'), thank_you: s('Thank you! We’ll get back to you within one business day.', '¡Gracias! Te responderemos en un día hábil.') },
      },
    ],
    funnels: [],
    workflows,
    templates: [
      tpl(s('Seasonal message', 'Mensaje de temporada'), t(k.offer.subject), mail(t(k.offer.body))),
      tpl(s('Stay in touch', 'Mantener contacto'), t(k.again.subject), mail(t(k.again.body))),
      tpl(s('Thank you after the first visit', 'Gracias tras la primera visita'), s('Thank you, {{contact.first_name|}}', 'Gracias, {{contact.first_name|}}'), mail(s('Thank you for choosing us. If anything isn’t right, reply to this email and we’ll sort it out.', 'Gracias por elegirnos. Si algo no quedó bien, responde a este correo y lo resolvemos.'), false)),
      sms(s('On our way', 'En camino'), s('Hi {{contact.first_name|}}, {{location.name}} here. We’re on our way and will be there in about __ minutes.', 'Hola {{contact.first_name|}}, somos {{location.name}}. Vamos en camino y llegamos en unos __ minutos.')),
      sms(s('Quick answer', 'Respuesta rápida'), s('Hi {{contact.first_name|}}, thanks for your message. When is a good time to call you? {{location.name}}', 'Hola {{contact.first_name|}}, gracias por tu mensaje. ¿A qué hora podemos llamarte? {{location.name}}')),
    ],
    products: [],
  };

  const kpi = (title: string, query: Record<string, unknown>) => ({ title, w: 3, h: 2, config: { viz: 'kpi', query } });
  const chart = (title: string, viz: string, query: Record<string, unknown>) => ({ title, w: 6, h: 4, config: { viz, query } });
  const check = (title: string, description: string, due_in_days: number) => ({ title, description, due_in_days });
  return {
    id: `${KIT}${k.key}`,
    name: `${k.icon} ${t(k.name)}`,
    description: t(k.description),
    group: 'industry',
    note: k.note ? t(k.note) : '',
    site: `${KIT}${k.key}-${lang}`,
    snapshot,
    extras: {
      dashboards: [
        {
          name: s('Overview', 'Resumen'),
          range: 'last_30_days',
          widgets: [
            kpi(s('New contacts', 'Contactos nuevos'), { source: 'contacts', measures: ['count'] }),
            kpi(s('Form submissions', 'Formularios recibidos'), { source: 'form_submissions', measures: ['count'] }),
            kpi(s('Open value', 'Valor abierto'), { source: 'opportunities', measures: ['calc:open_value'], range: 'all' }),
            kpi(s('Win rate', 'Tasa de cierre'), { source: 'opportunities', measures: ['calc:win_rate'], date_field: 'closed_at' }),
            chart(t(k.pipeline.name), 'funnel', { source: 'opportunities', measures: ['count'], group_by: ['stage'], filters: [{ field: 'pipeline', op: 'eq', value: `pipeline:${t(k.pipeline.name)}` }], range: 'all' }),
            chart(s('Where contacts come from', 'De dónde vienen los contactos'), 'hbar', { source: 'contacts', measures: ['count'], group_by: ['source'], limit: 10 }),
          ],
        },
      ],
      checklist: {
        project: s('Go live checklist', 'Lista para empezar'),
        description: s('What is left to do before this account goes live.', 'Lo que falta antes de publicar esta cuenta.'),
        tasks: [
          check(s('Check the website texts', 'Revisa los textos del sitio'), s('Services, answers and promises must be true for this business. Add phone, address and photos.', 'Servicios, respuestas y promesas deben ser ciertos para este negocio. Agrega teléfono, dirección y fotos.'), 1),
          check(s('Set opening hours in the calendar', 'Pon tu horario en el calendario'), s('The kit starts with Monday to Friday, 9 to 5.', 'El paquete empieza con lunes a viernes, de 9 a 5.'), 1),
          check(s('Generate the legal pages', 'Genera las páginas legales'), s('Consent & legal: enter the company details, then have an attorney review the texts.', 'Consentimiento y legal: escribe los datos de la empresa y pide a un abogado que revise los textos.'), 2),
          check(s('Connect email and phone', 'Conecta correo y teléfono'), s('Texts in the US need carrier registration (A2P 10DLC) with your SMS provider first.', 'Los SMS en EE. UU. requieren antes el registro A2P 10DLC con tu proveedor.'), 2),
          check(s('Add the Google review link', 'Agrega el enlace de reseñas de Google'), s('Settings → Reviews. Ask every customer, not only the happy ones.', 'Configuración → Reseñas. Pide reseña a todos los clientes, no solo a los contentos.'), 3),
          check(s('Test it, then turn on the automations', 'Pruébalo y activa las automatizaciones'), s('Send the form yourself, book a test appointment, read every email, then switch the workflows from draft to active.', 'Envía tú el formulario, reserva una cita de prueba, lee cada correo y pasa los flujos de borrador a activos.'), 3),
          ...(k.note ? [check(s('Read the rules for this industry', 'Lee las reglas de este sector'), t(k.note), 1)] : []),
        ],
      },
    },
  };
}

export const industryKits = (lang: ContentLang): BuiltinTemplate[] => KITS.map((k) => buildKit(k, lang === 'es' ? 'es' : 'en'));
