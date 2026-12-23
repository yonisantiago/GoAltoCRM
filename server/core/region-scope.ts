import { AsyncLocalStorage } from 'node:async_hooks';
import { ct } from '../i18n/content.js';
import { contentLang, locationLang, useScopeStorage, type Scope } from './region.js';
import { localizeTemplates } from './template.js';

/** Server only (imported once by core/app.ts): the language follows a request, and our default templates are translated. */
useScopeStorage(new AsyncLocalStorage<Scope>());
localizeTemplates((tpl, data) => {
  const loc = data?.location as { settings?: Record<string, any> } | undefined;
  return ct(tpl, loc?.settings ? locationLang(loc) : contentLang());
});
