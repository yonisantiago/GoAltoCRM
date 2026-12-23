import { contentLang, contentLocale, defaultTimezone } from '../core/region.js';
import type { AvvInput, Facts, LegalDoc, LegalProfile, SaleKind } from './legal-texts.js';

/**
 * Legal drafts for businesses in the United States, in English or Spanish (sub-accounts whose customer language is German get
 * the German documents of legal-texts.ts): business information, privacy policy, terms of service with the SMS terms carriers
 * ask for, refund policy, data processing agreement and an internal data inventory. Like the German ones they only name the
 * services the sub-account uses, mark gaps instead of making things up, and say that a lawyer has to review them.
 */

type Section = { heading: string; body: string };
type L2 = (en: string, es: string) => string;

export const isUs = (): boolean => contentLang() !== 'de';
const pick = (): L2 => (contentLang() === 'es' ? (_en, es) => es : (en) => en);

export const noticeUs = (t: L2 = pick()): string =>
  t(
    'Draft – not legal advice. This template was filled in automatically from your details and the features you use. Check every section, complete the marked gaps and have a licensed attorney review it before you publish it. State laws differ and change.',
    'Borrador: no es asesoría legal. Esta plantilla se llenó automáticamente con tus datos y las funciones que usas. Revisa cada sección, completa los espacios marcados y pide a un abogado con licencia que la revise antes de publicarla. Las leyes estatales varían y cambian.',
  );

export const US_FORMS = ['sole', 'llc', 'corp', 'scorp', 'partnership', 'nonprofit', 'other'] as const;
const FORM: Record<string, [string, string]> = {
  sole: ['Sole proprietorship', 'Propietario único'],
  llc: ['Limited liability company (LLC)', 'Compañía de responsabilidad limitada (LLC)'],
  corp: ['Corporation (C corp)', 'Corporación (C corp)'],
  scorp: ['Corporation (S corp)', 'Corporación (S corp)'],
  partnership: ['Partnership', 'Sociedad (partnership)'],
  nonprofit: ['Nonprofit organization', 'Organización sin fines de lucro'],
  other: ['Other', 'Otra'],
};
export const usFormLabel = (key: string, lang: string): string => (FORM[key] ?? FORM.other)[lang === 'es' ? 1 : 0];

export const US_DOCS: { kind: string; en: [string, string]; es: [string, string]; hosted: boolean; funnel: boolean }[] = [
  { kind: 'datenschutz', en: ['Privacy Policy', 'Covers the features you use (forms, text messages, payments, ads, analytics …), state privacy rights and the wording US carriers ask for.'], es: ['Política de privacidad', 'Cubre las funciones que usas (formularios, mensajes de texto, pagos, anuncios, analítica…), los derechos de privacidad estatales y el texto que piden los operadores de EE. UU.'], hosted: true, funnel: true },
  { kind: 'terms', en: ['Terms of Service', 'Use of your site and services, payments and renewals, and the SMS program terms.'], es: ['Términos del servicio', 'Uso de tu sitio y servicios, pagos y renovaciones, y los términos del programa de SMS.'], hosted: true, funnel: true },
  { kind: 'widerruf', en: ['Refund Policy', 'For digital products, services or shipped goods. You fill in your own time limits.'], es: ['Política de reembolsos', 'Para productos digitales, servicios o productos enviados. Tú indicas tus propios plazos.'], hosted: true, funnel: true },
  { kind: 'impressum', en: ['Business information', 'Who runs the business and how to reach it.'], es: ['Información de la empresa', 'Quién dirige la empresa y cómo contactarla.'], hosted: true, funnel: false },
  { kind: 'avv', en: ['Data Processing Agreement (DPA)', 'Draft for clients whose customer data you handle for them.'], es: ['Acuerdo de tratamiento de datos (DPA)', 'Borrador para clientes cuyos datos de clientes manejas.'], hosted: false, funnel: false },
  { kind: 'vvt', en: ['Data inventory', 'Internal list of what personal information you keep, why and where.'], es: ['Inventario de datos', 'Lista interna de qué información personal guardas, por qué y dónde.'], hosted: false, funnel: false },
];
export const usDocLabel = (kind: string): string | undefined => {
  const d = US_DOCS.find((x) => x.kind === kind);
  return d && (contentLang() === 'es' ? d.es[0] : d.en[0]);
};
/** Page addresses on websites and hosted copies: /privacy instead of /datenschutz. */
export const US_SLUGS: Record<string, string> = { datenschutz: 'privacy', terms: 'terms', widerruf: 'refunds', impressum: 'business-information' };

const SERVICE: Record<string, [string, string]> = {
  forms: ['Contact forms & inquiries', 'Formularios de contacto y consultas'],
  newsletter: ['Newsletter / email marketing', 'Boletín / marketing por correo'],
  email: ['Email delivery through a provider', 'Envío de correo mediante un proveedor'],
  sms: ['Text messages (SMS)', 'Mensajes de texto (SMS)'],
  whatsapp: ['WhatsApp / Facebook Messenger / Instagram (Meta)', 'WhatsApp / Facebook Messenger / Instagram (Meta)'],
  stripe: ['Payments through Stripe', 'Pagos con Stripe'],
  invoices: ['Invoices & bookkeeping', 'Facturas y contabilidad'],
  calendars: ['Online booking', 'Citas en línea'],
  calendar_sync: ['Calendar sync (Google / Microsoft)', 'Sincronización de calendario (Google / Microsoft)'],
  webinars: ['Webinars', 'Webinars'],
  chat: ['Live chat', 'Chat en vivo'],
  community: ['Community & members area', 'Comunidad y área de miembros'],
  telephony: ['Phone calls (Twilio)', 'Llamadas telefónicas (Twilio)'],
  voice_ai: ['AI phone agent', 'Agente telefónico con IA'],
  ai: ['AI features (texts, assistant)', 'Funciones de IA (textos, asistente)'],
  tickets: ['Support / tickets', 'Soporte / tickets'],
  affiliates: ['Affiliate program', 'Programa de afiliados'],
  google_reviews: ['Google reviews', 'Reseñas de Google'],
  attribution: ['Own source tracking (first-party cookie)', 'Medición de origen propia (cookie propia)'],
  cmp: ['Cookie banner / consent management', 'Aviso de cookies / gestión de consentimiento'],
  hr: ['Employee data', 'Datos de empleados'],
  ga: ['Google Analytics / Google Tag Manager', 'Google Analytics / Google Tag Manager'],
  meta_pixel: ['Meta pixel (Facebook / Instagram)', 'Píxel de Meta (Facebook / Instagram)'],
  google_ads: ['Google Ads (conversion tracking)', 'Google Ads (seguimiento de conversiones)'],
  tiktok: ['TikTok pixel', 'Píxel de TikTok'],
  linkedin: ['LinkedIn Insight Tag', 'LinkedIn Insight Tag'],
  hotjar: ['Hotjar / Microsoft Clarity', 'Hotjar / Microsoft Clarity'],
  youtube: ['YouTube videos', 'Videos de YouTube'],
  vimeo: ['Vimeo videos', 'Videos de Vimeo'],
  gmaps: ['Google Maps', 'Google Maps'],
  gfonts: ['Google Fonts (loaded from Google)', 'Google Fonts (cargadas desde Google)'],
  calendly: ['Calendly / Typeform / other embeds', 'Calendly / Typeform / otros contenidos'],
};
export const usServiceLabel = (id: string, lang: string): string | undefined => SERVICE[id]?.[lang === 'es' ? 1 : 0];

// --- helpers --------------------------------------------------------------------------------------------------------------

const todo = (t: L2, what: string) => `[${t('please complete', 'completar')}: ${what}]`;
const dateUs = (d: Date) => new Intl.DateTimeFormat(contentLocale(), { timeZone: defaultTimezone(), month: 'long', day: 'numeric', year: 'numeric' }).format(d);

function gaps(t: L2) {
  const missing: string[] = [];
  const need = (v: string | undefined, en: string, es: string): string => {
    const label = t(en, es);
    if (v?.trim()) return v.trim();
    if (!missing.includes(label)) missing.push(label);
    return todo(t, label);
  };
  return { missing, need };
}

function contactBlock(p: LegalProfile, t: L2, need: ReturnType<typeof gaps>['need']): string {
  const name = need(p.company, 'Business name', 'Nombre de la empresa');
  const street = need(p.street, 'Street address', 'Dirección');
  const place = [need(p.city, 'City', 'Ciudad'), [need(p.state, 'State', 'Estado'), need(p.zip, 'ZIP code', 'Código postal')].join(' ')].join(', ');
  return [`**${name}**`, street, place, `${t('Email', 'Correo')}: ${need(p.email, 'Email address', 'Correo electrónico')}`, p.phone ? `${t('Phone', 'Teléfono')}: ${p.phone}` : '', p.website ? `${t('Website', 'Sitio web')}: ${p.website}` : ''].filter(Boolean).join('\n');
}

const smsProvider = (id: string) => (/twilio/i.test(id) ? 'Twilio' : /telnyx/i.test(id) ? 'Telnyx' : '');
const aiProvider = (id: string) => (/anthropic|claude/i.test(id) ? 'Anthropic (Claude)' : /openai/i.test(id) ? 'OpenAI' : id);

function done(kind: string, title: string, S: Section[], missing: string[], services: string[], t: L2, now: Date): LegalDoc {
  return { kind, title, subtitle: `${t('Last updated', 'Última actualización')}: ${dateUs(now)}`, sections: S, missing, notice: noticeUs(t), services };
}

// --- business information ------------------------------------------------------------------------------------------------------

export function businessInfoUs(p: LegalProfile, now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const S: Section[] = [
    { heading: t('Who we are', 'Quiénes somos'), body: contactBlock(p, t, need) },
    { heading: t('Business type', 'Tipo de empresa'), body: `${usFormLabel(p.form, contentLang())}${p.state ? `, ${p.state}` : ''}${p.owner ? `\n${t('Owner / representative', 'Propietario / representante')}: ${p.owner}` : ''}` },
  ];
  if (p.profession || p.authority) S.push({ heading: t('License', 'Licencia'), body: [p.profession, p.authority].filter(Boolean).join('\n') });
  return done('impressum', t('Business information', 'Información de la empresa'), S, missing, [], t, now);
}

// --- privacy policy ------------------------------------------------------------------------------------------------------------

export function privacyUs(p: LegalProfile, f: Facts, services: string[], now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const has = (id: string) => services.includes(id);
  const co = need(p.company, 'Business name', 'Nombre de la empresa');
  const mail = p.dpo_email || need(p.email, 'Email address', 'Correo electrónico');
  const ads = ['meta_pixel', 'google_ads', 'tiktok', 'linkedin'].filter(has);
  const tracking = ads.length > 0 || has('ga') || has('hotjar') || has('attribution');
  const S: Section[] = [];
  S.push({
    heading: t('About this policy', 'Sobre esta política'),
    body: t(
      `This Privacy Policy explains what personal information ${co} (“we”, “us”) collects, how we use and share it, and what choices you have. It applies to our website, forms, messages and services.`,
      `Esta Política de privacidad explica qué información personal recopila ${co} (“nosotros”), cómo la usamos y compartimos, y qué opciones tienes. Se aplica a nuestro sitio web, formularios, mensajes y servicios.`,
    ),
  });

  const collect = [
    t('**Contact details**: name, email address, phone number, mailing address and company, when you give them to us.', '**Datos de contacto**: nombre, correo electrónico, teléfono, dirección y empresa, cuando nos los das.'),
    t('**What you send us**: messages, answers in forms, files and notes about your request.', '**Lo que nos envías**: mensajes, respuestas en formularios, archivos y notas sobre tu solicitud.'),
  ];
  if (has('stripe') || has('invoices')) collect.push(t('**Purchases and billing**: what you ordered, invoices and payment status. Card and bank details are processed by our payment provider; we do not store full card numbers.', '**Compras y facturación**: lo que pediste, facturas y estado del pago. Los datos de tarjeta y banco los procesa nuestro proveedor de pagos; no guardamos números de tarjeta completos.'));
  if (has('calendars') || has('webinars')) collect.push(t('**Appointments and events**: dates, attendance and your answers when booking.', '**Citas y eventos**: fechas, asistencia y tus respuestas al agendar.'));
  if (has('telephony') || has('voice_ai')) collect.push(t('**Phone calls**: phone number, time and length of the call, voicemails and – where we tell you – recordings and transcripts.', '**Llamadas**: número, hora y duración, mensajes de voz y, cuando te lo avisamos, grabaciones y transcripciones.'));
  if (has('community')) collect.push(t('**Member account**: login, profile, posts and learning progress.', '**Cuenta de miembro**: acceso, perfil, publicaciones y avance en los cursos.'));
  collect.push(t('**Device and usage information**: IP address, browser, pages viewed, referring page and similar technical data, collected automatically when you visit.', '**Información del dispositivo y de uso**: dirección IP, navegador, páginas vistas, página de origen y datos técnicos similares, recopilados automáticamente al visitarnos.'));
  S.push({ heading: t('Information we collect', 'Información que recopilamos'), body: `${collect.map((x) => `- ${x}`).join('\n')}\n\n${t('We get this information from you, automatically from your device, and from the service providers named below.', 'Obtenemos esta información de ti, automáticamente de tu dispositivo y de los proveedores mencionados abajo.')}` });

  const use = [
    t('answer your questions and provide the services you ask for', 'responder tus preguntas y prestar los servicios que solicitas'),
    ...(has('calendars') ? [t('schedule, confirm and remind you of appointments', 'agendar, confirmar y recordarte las citas')] : []),
    ...(has('stripe') || has('invoices') ? [t('process payments, send invoices and keep our books', 'procesar pagos, enviar facturas y llevar la contabilidad')] : []),
    ...(has('newsletter') || has('sms') ? [t('send you news and offers where you agreed or the law allows it', 'enviarte novedades y ofertas cuando lo aceptaste o la ley lo permite')] : []),
    ...(tracking ? [t('understand how our website is used and measure our advertising', 'entender cómo se usa nuestro sitio y medir nuestra publicidad')] : []),
    t('keep our services secure, prevent fraud and meet legal obligations', 'mantener seguros nuestros servicios, prevenir fraudes y cumplir obligaciones legales'),
  ];
  S.push({ heading: t('How we use it', 'Cómo la usamos'), body: `${t('We use personal information to:', 'Usamos la información personal para:')}\n\n${use.map((x) => `- ${x}`).join('\n')}` });

  if (has('newsletter') || has('email'))
    S.push({ heading: t('Marketing emails', 'Correos de marketing'), body: t(`Every marketing email from us has an unsubscribe link and our mailing address. We stop sending marketing emails promptly after you unsubscribe. You may still get messages about an order, invoice or appointment.${has('newsletter') && f.email_tracking ? ' We may measure whether emails are opened and which links are clicked.' : ''}`, `Cada correo de marketing incluye un enlace para darte de baja y nuestra dirección postal. Dejamos de enviarte marketing poco después de que te das de baja. Aún puedes recibir mensajes sobre un pedido, factura o cita.${has('newsletter') && f.email_tracking ? ' Podemos medir si los correos se abren y en qué enlaces se hace clic.' : ''}`) });

  // The non-sharing statement US carriers require for A2P 10DLC registration. Never weaken it with an exception for consent.
  if (has('sms') || has('telephony'))
    S.push({
      heading: t('Text messages (SMS)', 'Mensajes de texto (SMS)'),
      body: t(
        `If you agree to receive text messages from ${co}, we use your phone number to send the messages you signed up for, such as replies, appointment reminders, order updates and – if you agreed to them – offers. Consent is not a condition of buying anything. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help.\n\n**No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.** Text messaging opt-in data and consent are not shared with any third parties, except the providers that deliver the messages for us${smsProvider(f.sms_provider) ? ` (such as ${smsProvider(f.sms_provider)})` : ''}.`,
        `Si aceptas recibir mensajes de texto de ${co}, usamos tu número para enviarte los mensajes que solicitaste, como respuestas, recordatorios de citas, avisos de pedidos y, si los aceptaste, ofertas. El consentimiento no es condición para comprar. La frecuencia de los mensajes varía. Pueden aplicarse tarifas de mensajes y datos. Responde STOP para cancelar o HELP para obtener ayuda.\n\n**No compartiremos información móvil con terceros ni afiliados con fines de marketing o promoción.** Los datos y el consentimiento para mensajes de texto no se comparten con terceros, salvo los proveedores que entregan los mensajes por nosotros${smsProvider(f.sms_provider) ? ` (como ${smsProvider(f.sms_provider)})` : ''}.`,
      ),
    });
  if (has('telephony') || has('voice_ai'))
    S.push({ heading: t('Phone calls', 'Llamadas telefónicas'), body: t(`We may keep a record of calls. If a call is recorded or transcribed, we tell you at the start of the call.${has('voice_ai') ? ' Some calls are answered by an automated AI voice agent, which says so; you can ask for a person.' : ''}`, `Podemos llevar un registro de las llamadas. Si una llamada se graba o transcribe, te lo decimos al inicio.${has('voice_ai') ? ' Algunas llamadas las atiende un agente de voz automatizado con IA, que lo indica; puedes pedir hablar con una persona.' : ''}`) });
  if (has('ai'))
    S.push({ heading: t('AI features', 'Funciones de IA'), body: t(`We use AI tools${f.ai_provider ? ` from ${aiProvider(f.ai_provider)}` : ''} to help with replies, summaries and texts. The content of messages may be processed by the provider for this purpose. We do not make decisions with legal or similarly significant effects about you by automated means alone.`, `Usamos herramientas de IA${f.ai_provider ? ` de ${aiProvider(f.ai_provider)}` : ''} como apoyo para respuestas, resúmenes y textos. El proveedor puede procesar el contenido de los mensajes con ese fin. No tomamos decisiones con efectos legales o similares sobre ti solo por medios automatizados.`) });

  const cookies: string[] = [t('Cookies and similar technologies keep the site working and remember your choices.', 'Las cookies y tecnologías similares hacen funcionar el sitio y recuerdan tus preferencias.')];
  if (has('attribution')) cookies.push(t('Our own cookie remembers how you found us.', 'Una cookie propia recuerda cómo nos encontraste.'));
  const tools = ['ga', 'hotjar', ...ads].filter(has).map((id) => usServiceLabel(id, contentLang()));
  if (tools.length) cookies.push(t(`We also use tools of other companies: ${tools.join(', ')}. They may collect your IP address, device data and activity on our site and combine it with other information.`, `También usamos herramientas de otras empresas: ${tools.join(', ')}. Pueden recopilar tu dirección IP, datos del dispositivo y actividad en nuestro sitio y combinarlos con otra información.`));
  const embeds = ['youtube', 'vimeo', 'gmaps', 'gfonts', 'calendly'].filter(has).map((id) => usServiceLabel(id, contentLang()));
  if (embeds.length) cookies.push(t(`Some pages load content from other companies (${embeds.join(', ')}), which then receive your IP address.`, `Algunas páginas cargan contenido de otras empresas (${embeds.join(', ')}), que entonces reciben tu dirección IP.`));
  if (has('cmp')) cookies.push(t('You can change your choices at any time: [cookie settings](#cookie-settings).', 'Puedes cambiar tus preferencias en cualquier momento: [configuración de cookies](#cookie-settings).'));
  else cookies.push(t('You can block or delete cookies in your browser.', 'Puedes bloquear o borrar las cookies en tu navegador.'));
  cookies.push(t(`Our website does not currently respond to “Do Not Track” signals.${ads.length ? ` ${todo(t, 'how you honor opt-out signals such as Global Privacy Control, which several states require')}` : ''}`, `Nuestro sitio no responde actualmente a las señales “Do Not Track”.${ads.length ? ` ${todo(t, 'cómo respetas señales de exclusión como Global Privacy Control, que varios estados exigen')}` : ''}`));
  if (ads.length) missing.push(t('How you honor opt-out signals (Global Privacy Control)', 'Cómo respetas las señales de exclusión (Global Privacy Control)'));
  S.push({ heading: t('Cookies, analytics and advertising', 'Cookies, analítica y publicidad'), body: cookies.join('\n\n') });

  const share = [
    `**${t('Hosting and operations', 'Alojamiento y operación')}**: ${need(p.hosting, 'Hosting provider', 'Proveedor de alojamiento')}`,
    ...(has('stripe') ? [`**${t('Payments', 'Pagos')}**: Stripe`] : []),
    ...(has('email') || has('newsletter') ? [`**${t('Email delivery', 'Envío de correo')}**: ${f.email_provider && !/smtp|log/.test(f.email_provider) ? f.email_provider.replace(/^./, (c) => c.toUpperCase()) : t('our email provider', 'nuestro proveedor de correo')}`] : []),
    ...(has('calendar_sync') ? [`**${t('Calendar', 'Calendario')}**: Google / Microsoft`] : []),
    ...(has('whatsapp') ? [`**${t('Messaging', 'Mensajería')}**: Meta (WhatsApp, Messenger, Instagram)`] : []),
    ...(has('ai') ? [`**${t('AI', 'IA')}**: ${aiProvider(f.ai_provider) || t('our AI provider', 'nuestro proveedor de IA')}`] : []),
  ];
  S.push({
    heading: t('How we share it', 'Cómo la compartimos'),
    body: `${t('We share personal information with service providers that work for us and may use it only for that purpose:', 'Compartimos información personal con proveedores que trabajan para nosotros y solo pueden usarla con ese fin:')}\n\n${share.map((x) => `- ${x}`).join('\n')}\n\n${t('We may also share it when the law requires it, to protect rights and safety, or as part of a sale or merger of our business.', 'También podemos compartirla cuando la ley lo exige, para proteger derechos y seguridad, o como parte de una venta o fusión de la empresa.')}\n\n${ads.length ? t('**We do not sell personal information for money.** Some state laws treat the use of advertising pixels as “selling” or “sharing” personal information for targeted advertising. You can opt out as described below. Phone numbers collected for text messages are never part of this.', '**No vendemos información personal por dinero.** Algunas leyes estatales consideran el uso de píxeles publicitarios como “venta” o “compartición” para publicidad dirigida. Puedes excluirte como se describe abajo. Los teléfonos obtenidos para mensajes de texto nunca forman parte de esto.') : t('**We do not sell personal information**, and we do not share it for targeted advertising.', '**No vendemos información personal** ni la compartimos para publicidad dirigida.')}`,
  });
  S.push({ heading: t('How long we keep it', 'Cuánto tiempo la conservamos'), body: t(`We keep personal information as long as we need it for the purposes above and as long as tax, accounting and other laws require. After that we delete it or remove what identifies you. ${todo(t, 'your usual retention periods, e.g. inquiries, customer records, invoices')}`, `Conservamos la información personal mientras la necesitemos para los fines anteriores y mientras lo exijan las leyes fiscales, contables u otras. Después la eliminamos o quitamos lo que te identifica. ${todo(t, 'tus plazos habituales, p. ej., consultas, clientes, facturas')}`) });
  missing.push(t('Retention periods', 'Plazos de conservación'));
  S.push({ heading: t('Security', 'Seguridad'), body: t('We use reasonable technical and organizational measures to protect personal information, such as encrypted connections and access limited to people who need it. No system is completely secure.', 'Usamos medidas técnicas y organizativas razonables para proteger la información personal, como conexiones cifradas y acceso limitado a quienes lo necesitan. Ningún sistema es totalmente seguro.') });
  S.push({
    heading: t('Your privacy rights', 'Tus derechos de privacidad'),
    body: t(
      `You can ask us at any time to show you, correct or delete the personal information we have about you. Depending on the state you live in (for example California, Colorado, Connecticut, Texas or Virginia) and on whether that state’s law applies to our business, you may have the right to:\n\n- know what personal information we collect, use and share, and get a copy\n- correct it or have it deleted\n- opt out of its sale, of sharing for targeted advertising and of certain profiling\n- limit the use of sensitive information\n- appeal if we decline your request\n\nWe do not treat you worse for using these rights. To make a request, email **${mail}**${p.phone ? ` or call ${p.phone}` : ''}. We will verify your identity first. An authorized agent may act for you.`,
      `Puedes pedirnos en cualquier momento que te mostremos, corrijamos o eliminemos la información personal que tenemos sobre ti. Según el estado donde vivas (por ejemplo California, Colorado, Connecticut, Texas o Virginia) y si la ley de ese estado se aplica a nuestra empresa, puedes tener derecho a:\n\n- saber qué información recopilamos, usamos y compartimos, y obtener una copia\n- corregirla o pedir que se elimine\n- excluirte de su venta, de la compartición para publicidad dirigida y de cierta elaboración de perfiles\n- limitar el uso de información sensible\n- apelar si rechazamos tu solicitud\n\nNo te trataremos peor por ejercer estos derechos. Para hacer una solicitud, escribe a **${mail}**${p.phone ? ` o llama al ${p.phone}` : ''}. Primero verificaremos tu identidad. Un agente autorizado puede actuar por ti.`,
    ),
  });
  S.push({ heading: t('Children', 'Menores'), body: t('Our services are not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child gave us information, contact us and we will delete it.', 'Nuestros servicios no están dirigidos a menores de 13 años y no recopilamos a sabiendas su información personal. Si crees que un menor nos dio información, contáctanos y la eliminaremos.') });
  S.push({ heading: t('Changes', 'Cambios'), body: t('We update this policy when our services or the law change. The date at the top shows the latest version. We tell you about important changes in a suitable way, for example on this page or by email.', 'Actualizamos esta política cuando cambian nuestros servicios o la ley. La fecha de arriba muestra la última versión. Te avisamos de cambios importantes de forma adecuada, por ejemplo en esta página o por correo.') });
  S.push({ heading: t('Contact', 'Contacto'), body: `${contactBlock(p, t, need)}${p.dpo_name ? `\n${t('Privacy contact', 'Contacto de privacidad')}: ${p.dpo_name}${p.dpo_email ? `, ${p.dpo_email}` : ''}` : ''}` });
  return done('datenschutz', t('Privacy Policy', 'Política de privacidad'), S, missing, services, t, now);
}

// --- terms of service ---------------------------------------------------------------------------------------------------------------

export function termsUs(p: LegalProfile, f: Facts, services: string[], urls: { privacy?: string; refunds?: string } = {}, now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const has = (id: string) => services.includes(id);
  const co = need(p.company, 'Business name', 'Nombre de la empresa');
  const state = need(p.state, 'State', 'Estado');
  const link = (label: string, url?: string) => (url ? `[${label}](${url})` : label);
  const privacy = link(t('Privacy Policy', 'Política de privacidad'), urls.privacy);
  const refunds = link(t('Refund Policy', 'Política de reembolsos'), urls.refunds);
  const S: Section[] = [
    { heading: t('Agreement', 'Acuerdo'), body: t(`These Terms of Service are an agreement between you and ${co} (“we”, “us”). By using our website or services you accept them. If you do not agree, please do not use them. You must be at least 18 years old or have a parent’s or guardian’s permission.`, `Estos Términos del servicio son un acuerdo entre tú y ${co} (“nosotros”). Al usar nuestro sitio o servicios los aceptas. Si no estás de acuerdo, no los uses. Debes tener al menos 18 años o el permiso de tu madre, padre o tutor.`) },
    { heading: t('Our services', 'Nuestros servicios'), body: `${p.responsible ? `${p.responsible}\n\n` : `${todo(t, t('a short description of what you offer', 'una breve descripción de lo que ofreces'))}\n\n`}${t('What exactly we deliver, by when and at what price is stated in the offer, order or contract. If they conflict with these terms, the offer, order or contract applies.', 'Lo que entregamos exactamente, cuándo y a qué precio se indica en la oferta, pedido o contrato. Si contradicen estos términos, prevalece la oferta, el pedido o el contrato.')}` },
  ];
  if (!p.responsible) missing.push(t('What you offer', 'Lo que ofreces'));
  if (has('community')) S.push({ heading: t('Accounts', 'Cuentas'), body: t('Keep your login safe and your details up to date. You are responsible for what happens in your account. Tell us right away if you think someone else is using it.', 'Protege tu acceso y mantén tus datos al día. Eres responsable de lo que ocurra en tu cuenta. Avísanos de inmediato si crees que otra persona la usa.') });
  if (has('stripe') || has('invoices'))
    S.push({ heading: t('Prices, payments and renewals', 'Precios, pagos y renovaciones'), body: t(`Prices are in US dollars. Sales tax is added where it applies. Invoices are due by the date shown on them.\n\nSubscriptions renew automatically for the period and at the price shown when you sign up, until you cancel. You can cancel at any time before the next renewal by emailing us or in your account; we confirm it in writing. Refunds are covered in our ${refunds}.`, `Los precios están en dólares estadounidenses. Se agrega el impuesto sobre ventas cuando corresponde. Las facturas vencen en la fecha que indican.\n\nLas suscripciones se renuevan automáticamente por el periodo y al precio mostrados al inscribirte, hasta que canceles. Puedes cancelar en cualquier momento antes de la siguiente renovación por correo o en tu cuenta; lo confirmamos por escrito. Los reembolsos se rigen por nuestra ${refunds}.`) });
  if (has('calendars')) S.push({ heading: t('Appointments', 'Citas'), body: t(`Please tell us as early as you can if you need to cancel or reschedule. ${todo(t, 'your cancellation deadline and any no-show fee')}`, `Avísanos lo antes posible si necesitas cancelar o cambiar una cita. ${todo(t, 'tu plazo de cancelación y cualquier cargo por inasistencia')}`) });
  // What carriers expect in the terms of a business that sends text messages (A2P 10DLC, toll-free).
  if (has('sms') || has('telephony'))
    S.push({
      heading: t('Text message program', 'Programa de mensajes de texto'),
      body: t(
        `**Program:** ${co} text messages.\n\n- By giving us your phone number and agreeing to receive text messages, you allow ${co} to text you about your requests, appointments, orders and – if you agreed to them – offers. Consent is not a condition of any purchase.\n- Message frequency varies.\n- **Message and data rates may apply.**\n- To stop, reply **STOP** to any message. We confirm once and then stop. To start again, reply START.\n- For help, reply **HELP** or contact us at ${need(p.email, 'Email address', 'Correo electrónico')}${p.phone ? ` or ${p.phone}` : ''}.\n- Mobile carriers are not liable for delayed or undelivered messages.\n- How we handle your information is described in our ${privacy}.`,
        `**Programa:** mensajes de texto de ${co}.\n\n- Al darnos tu número y aceptar recibir mensajes, permites que ${co} te escriba sobre tus solicitudes, citas, pedidos y, si las aceptaste, ofertas. El consentimiento no es condición de compra.\n- La frecuencia de los mensajes varía.\n- **Pueden aplicarse tarifas de mensajes y datos.**\n- Para dejar de recibirlos, responde **STOP** a cualquier mensaje. Confirmamos una vez y dejamos de enviar. Para volver a recibirlos, responde START.\n- Para ayuda, responde **HELP** o contáctanos en ${need(p.email, 'Email address', 'Correo electrónico')}${p.phone ? ` o ${p.phone}` : ''}.\n- Los operadores móviles no son responsables por mensajes retrasados o no entregados.\n- En nuestra ${privacy} describimos cómo manejamos tu información.`,
      ),
    });
  S.push(
    { heading: t('Acceptable use', 'Uso aceptable'), body: t('Do not use our website or services to break the law, harm others, send spam, get into systems without permission or copy content without our consent. We may suspend access if you do.', 'No uses nuestro sitio o servicios para infringir la ley, dañar a otros, enviar spam, acceder a sistemas sin permiso o copiar contenido sin nuestro consentimiento. Podemos suspender el acceso si lo haces.') },
    { heading: t('Content and ownership', 'Contenido y propiedad'), body: t('Our website, texts, images and materials belong to us or our licensors. You may use them for the purpose they were provided for. What you give us stays yours; you allow us to use it to provide the services.', 'Nuestro sitio, textos, imágenes y materiales nos pertenecen a nosotros o a nuestros licenciantes. Puedes usarlos para el fin con que se entregaron. Lo que tú nos das sigue siendo tuyo; nos permites usarlo para prestar los servicios.') },
    { heading: t('No warranties', 'Sin garantías'), body: t('To the extent the law allows, our website and services are provided “as is” and “as available”, without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement. Any written warranty in your contract still applies.', 'En la medida en que la ley lo permita, nuestro sitio y servicios se ofrecen “tal cual” y “según disponibilidad”, sin garantías de ningún tipo, expresas o implícitas, incluidas las de comerciabilidad, idoneidad para un fin determinado y no infracción. Cualquier garantía escrita en tu contrato sigue vigente.') },
    { heading: t('Limitation of liability', 'Limitación de responsabilidad'), body: t('To the extent the law allows, we are not liable for indirect, incidental, special or consequential damages or lost profits, and our total liability is limited to what you paid us in the 12 months before the claim. Some states do not allow these limits, so they may not apply to you.', 'En la medida en que la ley lo permita, no respondemos por daños indirectos, incidentales, especiales o consecuentes ni por ganancias perdidas, y nuestra responsabilidad total se limita a lo que nos pagaste en los 12 meses anteriores al reclamo. Algunos estados no permiten estos límites, por lo que podrían no aplicarse a ti.') },
    { heading: t('Governing law', 'Ley aplicable'), body: t(`The laws of ${state} apply, without regard to its conflict-of-law rules. Disputes go to the state or federal courts there, unless the law gives you the right to use another court. ${todo(t, 'whether you want arbitration or a class action waiver – ask your attorney')}`, `Se aplican las leyes de ${state}, sin considerar sus normas sobre conflicto de leyes. Las disputas se resuelven en los tribunales estatales o federales de ese lugar, salvo que la ley te permita acudir a otro. ${todo(t, 'si quieres arbitraje o renuncia a demandas colectivas; consulta a tu abogado')}`) },
    { heading: t('Changes and ending', 'Cambios y terminación'), body: t('We may change these terms; the date at the top shows the latest version. We tell you about important changes in advance. Either of us may end the use of the services as described in your order or contract.', 'Podemos cambiar estos términos; la fecha de arriba muestra la última versión. Te avisamos con anticipación de los cambios importantes. Cualquiera de las partes puede terminar el uso de los servicios según lo indicado en tu pedido o contrato.') },
    { heading: t('Contact', 'Contacto'), body: contactBlock(p, t, need) },
  );
  return done('terms', t('Terms of Service', 'Términos del servicio'), S, missing, services, t, now);
}

// --- refund policy -----------------------------------------------------------------------------------------------------------------

export function refundsUs(p: LegalProfile, kind: SaleKind = 'digital', now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const days = todo(t, t('number of days', 'número de días'));
  missing.push(t('Number of days for refunds', 'Número de días para reembolsos'));
  const mail = need(p.email, 'Email address', 'Correo electrónico');
  const S: Section[] = [];
  if (kind === 'digital') S.push({ heading: t('Digital products', 'Productos digitales'), body: t(`You can ask for a full refund within ${days} of your purchase. After the refund, access to the product ends. ${todo(t, 'any exceptions, e.g. after a certain part was completed or downloaded')}`, `Puedes pedir un reembolso completo dentro de ${days} desde la compra. Después del reembolso termina el acceso al producto. ${todo(t, 'excepciones, p. ej., después de completar o descargar cierta parte')}`) });
  if (kind === 'service') S.push({ heading: t('Services', 'Servicios'), body: t(`You can cancel a service before it starts and get back what you paid, minus ${todo(t, 'any non-refundable deposit')}. Once work has started, we refund the part we have not delivered yet. If something is not right, tell us within ${days} and we will first try to fix it.`, `Puedes cancelar un servicio antes de que empiece y recuperar lo pagado, menos ${todo(t, 'cualquier anticipo no reembolsable')}. Una vez iniciado el trabajo, reembolsamos la parte que aún no hemos entregado. Si algo no está bien, avísanos dentro de ${days} y primero intentaremos corregirlo.`) });
  if (kind === 'physical') S.push({ heading: t('Returns', 'Devoluciones'), body: t(`You can return unused items in their original packaging within ${days} of delivery. Email us first; we will send you the return address and instructions. Return shipping is paid by ${todo(t, 'you or the customer')}. If an item arrives damaged or wrong, we pay for the return and replace or refund it.`, `Puedes devolver artículos sin usar en su empaque original dentro de ${days} desde la entrega. Escríbenos primero; te enviaremos la dirección e instrucciones. El envío de devolución lo paga ${todo(t, 'tú o el cliente')}. Si un artículo llega dañado o equivocado, pagamos la devolución y lo reemplazamos o reembolsamos.`) });
  S.push(
    { heading: t('Subscriptions', 'Suscripciones'), body: t('You can cancel a subscription at any time. It ends at the end of the period you already paid for, and you are not charged again.', 'Puedes cancelar una suscripción en cualquier momento. Termina al final del periodo ya pagado y no se te vuelve a cobrar.') },
    { heading: t('How to ask for a refund', 'Cómo pedir un reembolso'), body: t(`Email **${mail}** with your name and order or invoice number. We confirm your request and send approved refunds to your original payment method. Your bank may need several business days to show it.`, `Escribe a **${mail}** con tu nombre y número de pedido o factura. Confirmamos tu solicitud y enviamos los reembolsos aprobados a tu método de pago original. Tu banco puede tardar varios días hábiles en mostrarlo.`) },
    { heading: t('Your legal rights', 'Tus derechos legales'), body: t('This policy does not limit rights you have under federal or state law, such as cancellation rights for certain contracts.', 'Esta política no limita los derechos que tengas según la ley federal o estatal, como los derechos de cancelación de ciertos contratos.') },
    { heading: t('Contact', 'Contacto'), body: contactBlock(p, t, need) },
  );
  return done('widerruf', t('Refund Policy', 'Política de reembolsos'), S, missing, [], t, now);
}

// --- data processing agreement -------------------------------------------------------------------------------------------------------

export function dpaUs(p: LegalProfile, input: Partial<AvvInput>, f: Facts, services: string[], now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const has = (id: string) => services.includes(id);
  const proc = input.processor ?? { name: p.company, address: [p.street, p.city, [p.state, p.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '), representative: p.owner };
  const ctrl = input.controller ?? { name: '', address: '' };
  const subs = input.subprocessors?.map((x) => `${x.name} – ${x.task} (${x.place})`) ?? [
    `${p.hosting || todo(t, t('Hosting provider', 'Proveedor de alojamiento'))} – ${t('hosting and backups', 'alojamiento y copias de seguridad')}`,
    ...(has('email') ? [`${f.email_provider || t('Email provider', 'Proveedor de correo')} – ${t('email delivery', 'envío de correo')}`] : []),
    ...(has('sms') || has('telephony') ? [`${smsProvider(f.sms_provider) || 'Twilio'} – ${t('text messages and calls', 'mensajes de texto y llamadas')}`] : []),
    ...(has('stripe') ? [`Stripe – ${t('payments', 'pagos')}`] : []),
    ...(has('ai') ? [`${aiProvider(f.ai_provider) || t('AI provider', 'Proveedor de IA')} – ${t('AI features, if enabled', 'funciones de IA, si están activas')}`] : []),
  ];
  const S: Section[] = [
    { heading: t('Parties', 'Partes'), body: `**${t('Client (controller / business)', 'Cliente (responsable / empresa)')}:** ${need(ctrl.name, 'Client name', 'Nombre del cliente')}\n${need(ctrl.address, 'Client address', 'Dirección del cliente')}${ctrl.representative ? `\n${t('Represented by', 'Representado por')}: ${ctrl.representative}` : ''}\n\n**${t('Provider (processor / service provider)', 'Proveedor (encargado / proveedor de servicios)')}:** ${need(proc.name, 'Business name', 'Nombre de la empresa')}\n${need(proc.address, 'Street address', 'Dirección')}${proc.representative ? `\n${t('Represented by', 'Representado por')}: ${proc.representative}` : ''}` },
    { heading: t('1. Purpose and duration', '1. Objeto y duración'), body: t(`The provider processes personal information for the client in order to provide: ${input.service?.trim() || 'the CRM, communication and marketing software (contacts, forms, pages, email and text messages, appointments, payments)'}. This agreement lasts as long as the main contract.`, `El proveedor trata información personal por cuenta del cliente para prestar: ${input.service?.trim() || 'el software de CRM, comunicación y marketing (contactos, formularios, páginas, correo y mensajes, citas, pagos)'}. Este acuerdo dura lo mismo que el contrato principal.`) },
    { heading: t('2. Information and people', '2. Información y personas'), body: t('Contact details, messages, appointments, orders and billing data, usage data and records of consent of the client’s customers, leads and contacts.', 'Datos de contacto, mensajes, citas, pedidos y facturación, datos de uso y registros de consentimiento de los clientes, prospectos y contactos del cliente.') },
    { heading: t('3. What the provider does and does not do', '3. Lo que hace y no hace el proveedor'), body: t('The provider:\n\n- processes the information only on the client’s documented instructions and for the limited purposes in this agreement\n- does not sell or share it, and does not keep, use or disclose it outside the direct business relationship or for its own purposes\n- does not combine it with information from other sources, except as the law allows a service provider to do\n- keeps it confidential and binds its people to confidentiality\n- complies with the privacy laws that apply to it and tells the client if it can no longer do so\n- lets the client take reasonable steps to stop and fix unauthorized use', 'El proveedor:\n\n- trata la información solo según las instrucciones documentadas del cliente y para los fines limitados de este acuerdo\n- no la vende ni la comparte, y no la conserva, usa ni divulga fuera de la relación comercial directa ni para fines propios\n- no la combina con información de otras fuentes, salvo lo que la ley permite a un proveedor de servicios\n- la mantiene confidencial y obliga a su personal a la confidencialidad\n- cumple las leyes de privacidad que le aplican y avisa al cliente si ya no puede hacerlo\n- permite al cliente tomar medidas razonables para detener y corregir usos no autorizados') },
    { heading: t('4. Security and incidents', '4. Seguridad e incidentes'), body: t('The provider uses reasonable security measures (see Annex 1). It tells the client without undue delay after learning of a security incident that affects the client’s information, and helps the client meet its notification duties.', 'El proveedor usa medidas de seguridad razonables (ver Anexo 1). Avisa al cliente sin demora indebida cuando conoce un incidente que afecta su información y le ayuda a cumplir sus obligaciones de notificación.') },
    { heading: t('5. Requests, audits and help', '5. Solicitudes, auditorías y apoyo'), body: t('The provider helps the client answer privacy requests from individuals. It gives the client the information needed to show compliance and allows reasonable audits with advance notice.', 'El proveedor ayuda al cliente a responder solicitudes de privacidad de las personas. Le entrega la información necesaria para demostrar el cumplimiento y permite auditorías razonables con aviso previo.') },
    { heading: t('6. Subprocessors', '6. Subencargados'), body: t('The client agrees to the subprocessors in Annex 2. The provider binds them to the same duties in writing and tells the client at least 14 days before adding or replacing one, so the client can object.', 'El cliente acepta los subencargados del Anexo 2. El proveedor los obliga por escrito a los mismos deberes y avisa al cliente al menos 14 días antes de agregar o cambiar uno, para que pueda oponerse.') },
    { heading: t('7. End of the agreement', '7. Fin del acuerdo'), body: t('When the services end, the provider returns or deletes the information as the client chooses, unless the law requires it to be kept.', 'Al terminar los servicios, el proveedor devuelve o elimina la información según elija el cliente, salvo que la ley exija conservarla.') },
    { heading: t('8. General', '8. General'), body: t(`The laws of ${need(p.state, 'State', 'Estado')} apply. If this agreement conflicts with the main contract on privacy, this agreement applies.\n\nDate: ____________\n\n______________________ (Client)        ______________________ (Provider)`, `Se aplican las leyes de ${need(p.state, 'State', 'Estado')}. Si este acuerdo contradice el contrato principal en materia de privacidad, prevalece este acuerdo.\n\nFecha: ____________\n\n______________________ (Cliente)        ______________________ (Proveedor)`) },
    { heading: t('Annex 1 – Security measures', 'Anexo 1: Medidas de seguridad'), body: measures(t) },
    { heading: t('Annex 2 – Subprocessors', 'Anexo 2: Subencargados'), body: subs.map((x) => `- ${x}`).join('\n') },
  ];
  return done('avv', t('Data Processing Agreement', 'Acuerdo de tratamiento de datos'), S, missing, services, t, now);
}

const measures = (t: L2) =>
  [
    t('Personal logins with strong passwords, optional two-factor sign-in and passkeys; sessions expire.', 'Accesos personales con contraseñas seguras, verificación en dos pasos y passkeys opcionales; las sesiones caducan.'),
    t('Roles and permissions; each client’s data is kept separate from other clients.', 'Roles y permisos; los datos de cada cliente se mantienen separados.'),
    t('Encrypted connections (TLS); stored access keys are encrypted.', 'Conexiones cifradas (TLS); las claves de acceso guardadas están cifradas.'),
    t('Activity log for changes; regular backups. (Check that your own server setup matches this list.)', 'Registro de actividad de los cambios; copias de seguridad periódicas. (Verifica que tu servidor cumpla esta lista.)'),
  ].map((x) => `- ${x}`).join('\n');

// --- data inventory --------------------------------------------------------------------------------------------------------------------

export function inventoryUs(p: LegalProfile, services: string[], now = new Date()): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const has = (id: string) => services.includes(id);
  const host = p.hosting || t('hosting provider', 'proveedor de alojamiento');
  const rows: [string, string, string, string][] = [
    [t('Customers and leads (CRM)', 'Clientes y prospectos (CRM)'), t('manage relationships and conversations', 'gestionar relaciones y conversaciones'), t('name, contact details, notes, messages', 'nombre, contacto, notas, mensajes'), host],
  ];
  const add = (on: boolean, r: [string, string, string, string]) => void (on && rows.push(r));
  add(has('forms'), [t('Forms', 'Formularios'), t('answer inquiries', 'responder consultas'), t('contact details, answers', 'contacto, respuestas'), host]);
  add(has('newsletter') || has('sms'), [t('Marketing messages', 'Mensajes de marketing'), t('send news and offers', 'enviar novedades y ofertas'), t('email, phone, proof of consent, opens and clicks', 'correo, teléfono, prueba de consentimiento, aperturas y clics'), t('email and text providers', 'proveedores de correo y mensajes')]);
  add(has('stripe') || has('invoices'), [t('Billing and payments', 'Facturación y pagos'), t('charge customers, bookkeeping, taxes', 'cobrar, contabilidad, impuestos'), t('billing address, invoices, payment status', 'dirección, facturas, estado de pago'), t('Stripe, accountant, tax authorities', 'Stripe, contador, autoridades fiscales')]);
  add(has('calendars'), [t('Appointments', 'Citas'), t('schedule and remind', 'agendar y recordar'), t('contact details, date, answers', 'contacto, fecha, respuestas'), has('calendar_sync') ? 'Google / Microsoft' : host]);
  add(has('telephony') || has('voice_ai'), [t('Phone calls', 'Llamadas'), t('handle calls, quality', 'atender llamadas, calidad'), t('number, time, length, recordings if used', 'número, hora, duración, grabaciones si se usan'), 'Twilio']);
  add(has('community') || has('webinars'), [t('Members, courses and webinars', 'Miembros, cursos y webinars'), t('give access to content', 'dar acceso al contenido'), t('login, posts, progress, attendance', 'acceso, publicaciones, avance, asistencia'), host]);
  add(has('tickets'), [t('Support', 'Soporte'), t('solve requests', 'resolver solicitudes'), t('messages, attachments', 'mensajes, archivos'), host]);
  add(['ga', 'meta_pixel', 'google_ads', 'tiktok', 'linkedin', 'hotjar', 'attribution'].some(has), [t('Website analytics and ads', 'Analítica y anuncios'), t('measure use and advertising', 'medir uso y publicidad'), t('IP address, device, pages viewed', 'dirección IP, dispositivo, páginas vistas'), t('analytics and ad companies', 'empresas de analítica y publicidad')]);
  add(has('hr'), [t('Employees', 'Empleados'), t('payroll, time off, records', 'nómina, ausencias, expedientes'), t('contact details, hours, documents', 'contacto, horas, documentos'), t('payroll provider, authorities', 'proveedor de nómina, autoridades')]);
  const S: Section[] = [{ heading: t('Business', 'Empresa'), body: contactBlock(p, t, need) }];
  rows.forEach(([name, why, what, who], i) => S.push({ heading: `${i + 1}. ${name}`, body: `- **${t('Why', 'Para qué')}:** ${why}\n- **${t('What', 'Qué')}:** ${what}\n- **${t('Who receives it', 'Quién la recibe')}:** ${who}\n- **${t('Kept for', 'Se conserva')}:** ${todo(t, t('retention period', 'plazo de conservación'))}` }));
  S.push({ heading: t('Security measures', 'Medidas de seguridad'), body: measures(t) });
  return done('vvt', t('Data inventory', 'Inventario de datos'), S, missing, services, t, now);
}

// --- accessibility statement -------------------------------------------------------------------------------------------------------------

export function accessibilityUs(i: { company: string; email: string; phone: string; website: string; address: string; date: string; findings: string[] }): LegalDoc {
  const t = pick();
  const { missing, need } = gaps(t);
  const co = need(i.company, 'Business name', 'Nombre de la empresa');
  const known = i.findings.length ? `${t('We know about these points and are working on them:', 'Conocemos estos puntos y trabajamos en ellos:')}\n${i.findings.map((x) => `- ${x}`).join('\n')}` : t('Our automatic check found no problems. A manual check is still to be done.', 'Nuestra revisión automática no encontró problemas. Falta una revisión manual.');
  return {
    kind: 'barrierefreiheit',
    title: t('Accessibility Statement', 'Declaración de accesibilidad'),
    subtitle: `${t('Last updated', 'Última actualización')}: ${i.date}`,
    sections: [
      { heading: t('Our goal', 'Nuestro objetivo'), body: t(`${co} wants everyone to be able to use ${i.website || 'this website'}, including people with disabilities. We use the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA, as our guide.`, `${co} quiere que todas las personas puedan usar ${i.website || 'este sitio web'}, incluidas las personas con discapacidad. Nos guiamos por las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1, nivel AA.`) },
      { heading: t('Known limits', 'Límites conocidos'), body: known },
      { heading: t('How we checked', 'Cómo lo revisamos'), body: t(`We ran an automatic check on ${i.date} (alternative texts, headings, form labels, link and button names, contrast, language, focus). Automatic checks find only some barriers. ${todo(t, 'manual test with keyboard and screen reader')}`, `Hicimos una revisión automática el ${i.date} (textos alternativos, encabezados, etiquetas de formularios, nombres de enlaces y botones, contraste, idioma, foco). Las revisiones automáticas solo encuentran parte de las barreras. ${todo(t, 'prueba manual con teclado y lector de pantalla')}`) },
      { heading: t('Tell us', 'Cuéntanos'), body: `${t('If you run into a barrier or need something in another format, please contact us and we will help:', 'Si encuentras una barrera o necesitas algo en otro formato, contáctanos y te ayudaremos:')}\n\n${co}${i.address ? `\n${i.address}` : ''}\n${t('Email', 'Correo')}: ${need(i.email, 'Email address', 'Correo electrónico')}${i.phone ? `\n${t('Phone', 'Teléfono')}: ${i.phone}` : ''}` },
    ],
    missing,
    notice: noticeUs(t),
    services: [],
  };
}
