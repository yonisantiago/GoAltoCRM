import type { Audit, CheckKey } from './prospect-audit.js';
import { problems } from './prospect-audit.js';

/** What the report page and the first email say about each check, in the customer language of the agency's account. */
type Lang = 'en' | 'es';
type Row = { good: string; bad: string; why: string };
export const CHECK_TEXT: Record<Lang, Record<CheckKey, Row>> = {
  en: {
    online: { good: 'The website loads', bad: 'The website did not load', why: 'Customers who find you online end up on an error page.' },
    https: { good: 'The connection is secure (https)', bad: 'The connection is not secure', why: 'Browsers show a “Not secure” warning, and many visitors leave.' },
    mobile: { good: 'The page is set up for phones', bad: 'The page is not set up for phones', why: 'On a phone the text is tiny and people have to zoom.' },
    speed: { good: 'The page answers quickly', bad: 'The page is slow to answer', why: 'Visitors who have to wait often go back to the search results.' },
    title: { good: 'The page has a clear title for search engines', bad: 'The page title says little or nothing', why: 'The title is the headline people see in Google.' },
    description: { good: 'There is a description for search results', bad: 'There is no description for search results', why: 'Google then picks a random piece of text to show under your name.' },
    phone_link: { good: 'The phone number can be tapped to call', bad: 'The phone number cannot be tapped to call', why: 'On a phone, one tap is the easiest way to reach you.' },
    contact_form: { good: 'Visitors can send a message', bad: 'We found no contact form', why: 'People who visit in the evening have no way to leave their details.' },
    booking: { good: 'Visitors can book or schedule online', bad: 'We found no way to book online', why: 'Many people prefer picking a time over calling during work hours.' },
    chat: { good: 'There is a chat', bad: 'There is no chat', why: '' },
    schema: { good: 'Search engines can read your business details', bad: 'Business details are not marked up for search engines', why: 'Address, hours and phone are harder to show in search results.' },
    analytics: { good: 'Visits are measured', bad: 'Visits are not measured', why: '' },
    social: { good: 'Your social profiles are linked', bad: 'No social profiles are linked', why: 'Visitors look for photos and recent posts before they call.' },
    fresh: { good: 'The page looks up to date', bad: 'The page shows an old year at the bottom', why: 'It can look as if the business is no longer active.' },
  },
  es: {
    online: { good: 'El sitio web carga', bad: 'El sitio web no cargó', why: 'Quienes te encuentran en línea llegan a una página de error.' },
    https: { good: 'La conexión es segura (https)', bad: 'La conexión no es segura', why: 'El navegador muestra el aviso «No seguro» y muchos visitantes se van.' },
    mobile: { good: 'La página está preparada para celulares', bad: 'La página no está preparada para celulares', why: 'En el celular el texto se ve diminuto y hay que ampliar.' },
    speed: { good: 'La página responde rápido', bad: 'La página tarda en responder', why: 'Quien tiene que esperar suele volver a los resultados de búsqueda.' },
    title: { good: 'La página tiene un título claro para los buscadores', bad: 'El título de la página dice poco o nada', why: 'El título es lo primero que la gente ve en Google.' },
    description: { good: 'Hay una descripción para los buscadores', bad: 'No hay descripción para los buscadores', why: 'Google elige entonces un texto cualquiera para mostrar bajo tu nombre.' },
    phone_link: { good: 'Se puede llamar tocando el número', bad: 'No se puede llamar tocando el número', why: 'En el celular, un toque es la forma más fácil de contactarte.' },
    contact_form: { good: 'Los visitantes pueden enviar un mensaje', bad: 'No encontramos un formulario de contacto', why: 'Quien visita de noche no tiene cómo dejar sus datos.' },
    booking: { good: 'Se puede reservar en línea', bad: 'No encontramos cómo reservar en línea', why: 'Mucha gente prefiere elegir una hora que llamar en horario de trabajo.' },
    chat: { good: 'Hay un chat', bad: 'No hay chat', why: '' },
    schema: { good: 'Los buscadores pueden leer los datos de tu negocio', bad: 'Los datos del negocio no están marcados para los buscadores', why: 'Dirección, horario y teléfono son más difíciles de mostrar en los resultados.' },
    analytics: { good: 'Se miden las visitas', bad: 'No se miden las visitas', why: '' },
    social: { good: 'Tus redes sociales están enlazadas', bad: 'No hay redes sociales enlazadas', why: 'La gente busca fotos y publicaciones recientes antes de llamar.' },
    fresh: { good: 'La página se ve actualizada', bad: 'La página muestra un año antiguo al final', why: 'Puede parecer que el negocio ya no está activo.' },
  },
};

/** A first email, short and true: what was checked, what was found, one offer. The sender edits it before it goes out. */
export function draftEmail(i: { lang: Lang; business: string; audit: Audit | null; website: string; report: string; me: string; agency: string }): { subject: string; body: string } {
  const es = i.lang === 'es';
  const found = i.audit ? problems(i.audit).slice(0, 3).map((k) => `- ${CHECK_TEXT[i.lang][k].bad}`) : [];
  const sign = `${i.me}\n${i.agency}`;
  if (!i.website)
    return es
      ? { subject: `Pregunta sobre ${i.business}`, body: `Hola:\n\nSoy ${i.me}, de ${i.agency}. Buscaba ${i.business} en internet y no encontré un sitio web. ¿Tienen uno?\n\nSi no, con gusto les muestro cómo se vería una página sencilla donde la gente pueda llamar o reservar. ¿Les interesa?\n\n${sign}` }
      : { subject: `Question about ${i.business}`, body: `Hi,\n\nI’m ${i.me} from ${i.agency}. I was looking for ${i.business} online and couldn’t find a website. Do you have one?\n\nIf not, I’d be happy to show you what a simple page where people can call or book could look like. Would that be useful?\n\n${sign}` };
  const list = found.length ? `\n\n${found.join('\n')}\n\n` : '\n\n';
  return es
    ? { subject: `Revisé el sitio web de ${i.business}`, body: `Hola:\n\nSoy ${i.me}, de ${i.agency}. Hice una revisión rápida y automática de su sitio web${found.length ? ' y noté algunas cosas que pueden costarles clientes:' : '.'}${list}El informe completo está aquí: ${i.report}\n\n¿Quieren que se lo explique? Basta con responder a este correo.\n\n${sign}` }
    : { subject: `I took a look at ${i.business}’s website`, body: `Hi,\n\nI’m ${i.me} from ${i.agency}. I ran a quick automated check of your website${found.length ? ' and noticed a few things that may be costing you customers:' : '.'}${list}You can see the full report here: ${i.report}\n\nWould you like me to walk you through it? Just reply to this email.\n\n${sign}` };
}
