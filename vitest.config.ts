import { defineConfig } from 'vitest/config';

// The suite describes the source language and the home market of the code (German, euros, +49): tests/region.test.ts covers the
// defaults of a fresh installation (server/core/region.ts) and the customer languages.
const HOME = { PGHL_DEFAULT_LANG: 'de', PGHL_DEFAULT_CURRENCY: 'EUR', PGHL_DEFAULT_COUNTRY_CODE: '+49', PGHL_TIMEZONE: 'Europe/Berlin' };
Object.assign(process.env, HOME);

export default defineConfig({ test: { include: ['tests/**/*.test.ts'], testTimeout: 20000, env: HOME } });
