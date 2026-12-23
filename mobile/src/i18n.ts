/** English and Spanish. `t('key', {n: 3})` fills {n}. The language follows the phone unless the person picks one. */
export const EN = {
  connect_title: 'Connect to your CRM', connect_text: 'Enter your work email or the web address you use to open the CRM.', connect_field: 'Email or address', connect_go: 'Continue',
  connect_none: 'No CRM found there. Enter the web address you use in your browser, for example crm.example.com.', connect_offline: 'No connection. Check your internet and try again.',
  signin_other: 'Use a different server', signin_help: 'Sign in as you do in the browser.', signin_failed: 'The app couldn’t finish signing in. Please try again.',
  tab_home: 'Home', tab_inbox: 'Inbox', tab_tasks: 'Tasks', tab_calendar: 'Calendar', tab_more: 'More',
  all_accounts: 'All accounts', account: 'Account', cancel: 'Cancel', save: 'Save', add: 'Add', close: 'Close', retry: 'Try again', done: 'Done', send: 'Send', back: 'Back',
  unread: 'Unread messages', due_today: 'Due today', overdue: 'Overdue', appointments_today: 'Appointments today', leads_today: 'New leads today', leads_week: '{n} in 7 days', missed_calls: 'Missed calls today',
  open_deals: 'Open deals', open_deals_n: 'Deals: {n}', revenue_month: 'Revenue this month', open_invoices: 'Unpaid invoices', rating: 'Rating', rating_n: 'Reviews: {n}', next_up: 'Next appointments', updated: 'Updated {time}',
  inbox_empty: 'No conversations yet.', inbox_empty_unread: 'Nothing unread.', filter_all: 'All', filter_unread: 'Unread', you: 'You', reply_ph: 'Write a message', reply_subject: 'Subject', reply_via: 'Send by {channel}', call: 'Call', email: 'Email', mark_read: 'Mark as read', msg_failed: 'Not delivered: {error}',
  no_reply: 'You can’t reply here. This contact has no phone number or email.',
  tasks_open: 'Open', tasks_today: 'Today', tasks_done: 'Done', tasks_empty: 'No tasks here.', task_new: 'New task', task_title: 'What needs to be done?', task_note: 'Note', task_due: 'Due', due_none: 'No date', due_tomorrow: 'Tomorrow', due_week: 'In a week', complete: 'Mark as done', reopen: 'Reopen',
  capture_title: 'Quick note', capture_ph: 'For example: Call Ana on Friday about the quote', capture_hint: 'Type or dictate. It becomes a task, or a note on a contact.', capture_task: 'Saved as a task: {title}', capture_note: 'Saved as a note on {name}',
  cal_empty: 'No appointments in the next {n} days.', confirm: 'Confirm', showed: 'Showed up', noshow: 'Didn’t show up', cancel_appt: 'Cancel appointment', cancel_ask: 'Cancel this appointment? The customer may be notified.', join: 'Join meeting', keep: 'Keep it', today: 'Today', tomorrow: 'Tomorrow',
  st_confirmed: 'Confirmed', st_pending: 'Pending', st_cancelled: 'Cancelled', st_showed: 'Showed up', st_noshow: 'No-show', st_booked: 'Booked', st_new: 'New',
  contacts: 'Contacts', contacts_ph: 'Name, email, phone or company', contacts_empty: 'No contacts found.', contact_new: 'New contact', first_name: 'First name', last_name: 'Last name', phone: 'Phone', company: 'Company', note: 'Note', contact_saved: 'Contact saved', open_contact: 'Open contact', add_note: 'Add note', note_saved: 'Note saved',
  deals: 'Deals', deals_empty: 'No open deals.', deals_top: 'Largest open deals',
  full_app: 'Open the full app', full_app_text: 'Automations, websites, invoices, reports and everything else', settings: 'Settings',
  notif: 'Notifications', notif_on: 'New messages, tasks and appointments', notif_off_server: 'Your server isn’t set up for iPhone notifications yet. An admin can turn them on.', notif_denied: 'Notifications are turned off for this app in iPhone Settings.', open_settings: 'Open Settings', lock: 'Lock with Face ID', lock_text: 'Asks for Face ID, Touch ID or your passcode when you open the app', lock_none: 'Set up Face ID, Touch ID or a passcode on this iPhone first.', unlock: 'Unlock', locked: 'Locked',
  language: 'Language', lang_auto: 'Automatic', signed_in: 'Signed in as', server: 'Server', version: 'Version', sign_out: 'Sign out', sign_out_ask: 'Sign out on this device?', signed_out: 'You were signed out on this device. Please sign in again.',
  err_generic: 'Something went wrong. Please try again.', err_offline: 'No connection', stale: 'No connection. Showing what was loaded last.', forbidden: 'You don’t have access to this area.', pick_account: 'Which account?',
  web_error: 'The page couldn’t be loaded.', privacy: 'Privacy policy', unknown: 'Unknown',
  ch_email: 'Email', ch_sms: 'Text message', ch_whatsapp: 'WhatsApp', ch_chat: 'Website chat', ch_call: 'Call', ch_facebook: 'Messenger', ch_instagram: 'Instagram', ch_telegram: 'Telegram',
};
export type Key = keyof typeof EN;
export const ES: Record<Key, string> = {
  connect_title: 'Conéctate a tu CRM', connect_text: 'Escribe tu correo del trabajo o la dirección web con la que abres el CRM.', connect_field: 'Correo o dirección', connect_go: 'Continuar',
  connect_none: 'Ahí no hay ningún CRM. Escribe la dirección que usas en el navegador, por ejemplo crm.example.com.', connect_offline: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  signin_other: 'Usar otro servidor', signin_help: 'Inicia sesión como en el navegador.', signin_failed: 'La app no pudo terminar el inicio de sesión. Inténtalo de nuevo.',
  tab_home: 'Inicio', tab_inbox: 'Mensajes', tab_tasks: 'Tareas', tab_calendar: 'Calendario', tab_more: 'Más',
  all_accounts: 'Todas las cuentas', account: 'Cuenta', cancel: 'Cancelar', save: 'Guardar', add: 'Agregar', close: 'Cerrar', retry: 'Reintentar', done: 'Listo', send: 'Enviar', back: 'Atrás',
  unread: 'Mensajes sin leer', due_today: 'Para hoy', overdue: 'Atrasadas', appointments_today: 'Citas de hoy', leads_today: 'Prospectos de hoy', leads_week: '{n} en 7 días', missed_calls: 'Llamadas perdidas hoy',
  open_deals: 'Oportunidades abiertas', open_deals_n: 'Oportunidades: {n}', revenue_month: 'Ingresos del mes', open_invoices: 'Facturas sin pagar', rating: 'Calificación', rating_n: 'Reseñas: {n}', next_up: 'Próximas citas', updated: 'Actualizado {time}',
  inbox_empty: 'Aún no hay conversaciones.', inbox_empty_unread: 'No hay mensajes sin leer.', filter_all: 'Todos', filter_unread: 'Sin leer', you: 'Tú', reply_ph: 'Escribe un mensaje', reply_subject: 'Asunto', reply_via: 'Enviar por {channel}', call: 'Llamar', email: 'Correo', mark_read: 'Marcar como leído', msg_failed: 'No entregado: {error}',
  no_reply: 'Aquí no puedes responder. Este contacto no tiene teléfono ni correo.',
  tasks_open: 'Abiertas', tasks_today: 'Hoy', tasks_done: 'Hechas', tasks_empty: 'No hay tareas aquí.', task_new: 'Nueva tarea', task_title: '¿Qué hay que hacer?', task_note: 'Nota', task_due: 'Vence', due_none: 'Sin fecha', due_tomorrow: 'Mañana', due_week: 'En una semana', complete: 'Marcar como hecha', reopen: 'Reabrir',
  capture_title: 'Nota rápida', capture_ph: 'Por ejemplo: Llamar a Ana el viernes por la cotización', capture_hint: 'Escribe o dicta. Se guarda como tarea o como nota de un contacto.', capture_task: 'Guardado como tarea: {title}', capture_note: 'Guardado como nota de {name}',
  cal_empty: 'No hay citas en los próximos {n} días.', confirm: 'Confirmar', showed: 'Asistió', noshow: 'No asistió', cancel_appt: 'Cancelar cita', cancel_ask: '¿Cancelar esta cita? Es posible que el cliente reciba un aviso.', join: 'Entrar a la reunión', keep: 'Conservar', today: 'Hoy', tomorrow: 'Mañana',
  st_confirmed: 'Confirmada', st_pending: 'Pendiente', st_cancelled: 'Cancelada', st_showed: 'Asistió', st_noshow: 'No asistió', st_booked: 'Reservada', st_new: 'Nueva',
  contacts: 'Contactos', contacts_ph: 'Nombre, correo, teléfono o empresa', contacts_empty: 'No se encontraron contactos.', contact_new: 'Nuevo contacto', first_name: 'Nombre', last_name: 'Apellido', phone: 'Teléfono', company: 'Empresa', note: 'Nota', contact_saved: 'Contacto guardado', open_contact: 'Abrir contacto', add_note: 'Agregar nota', note_saved: 'Nota guardada',
  deals: 'Oportunidades', deals_empty: 'No hay oportunidades abiertas.', deals_top: 'Oportunidades abiertas más grandes',
  full_app: 'Abrir la app completa', full_app_text: 'Automatizaciones, sitios web, facturas, informes y todo lo demás', settings: 'Ajustes',
  notif: 'Notificaciones', notif_on: 'Mensajes nuevos, tareas y citas', notif_off_server: 'Tu servidor aún no está preparado para notificaciones en iPhone. Un administrador puede activarlas.', notif_denied: 'Las notificaciones de esta app están desactivadas en los Ajustes del iPhone.', open_settings: 'Abrir Ajustes', lock: 'Bloquear con Face ID', lock_text: 'Pide Face ID, Touch ID o tu código al abrir la app', lock_none: 'Primero configura Face ID, Touch ID o un código en este iPhone.', unlock: 'Desbloquear', locked: 'Bloqueada',
  language: 'Idioma', lang_auto: 'Automático', signed_in: 'Sesión iniciada como', server: 'Servidor', version: 'Versión', sign_out: 'Cerrar sesión', sign_out_ask: '¿Cerrar la sesión en este dispositivo?', signed_out: 'Se cerró tu sesión en este dispositivo. Vuelve a iniciar sesión.',
  err_generic: 'Algo salió mal. Inténtalo de nuevo.', err_offline: 'Sin conexión', stale: 'Sin conexión. Se muestra lo último que se cargó.', forbidden: 'No tienes acceso a esta sección.', pick_account: '¿Qué cuenta?',
  web_error: 'No se pudo cargar la página.', privacy: 'Política de privacidad', unknown: 'Desconocido',
  ch_email: 'Correo', ch_sms: 'Mensaje de texto', ch_whatsapp: 'WhatsApp', ch_chat: 'Chat del sitio', ch_call: 'Llamada', ch_facebook: 'Messenger', ch_instagram: 'Instagram', ch_telegram: 'Telegram',
};
export type Lang = 'en' | 'es';
export type Vars = Record<string, string | number>;
export const translate = (lang: Lang, key: Key, vars: Vars = {}): string => (lang === 'es' ? ES : EN)[key].replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
export type T = (key: Key, vars?: Vars) => string;
