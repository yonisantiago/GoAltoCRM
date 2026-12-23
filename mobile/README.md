# GoAlto CRM for iPhone and iPad

React Native app with [Expo](https://expo.dev) for a server that runs this CRM. How to build it with your Apple account, set up notifications and submit it: **[docs/ios-app.md](../docs/ios-app.md)**.

```bash
npm ci
npm run typecheck && npm test
npx expo start --web        # preview in the browser (no sign-in page there)
npx expo run:ios            # on a Mac with Xcode: iPhone simulator
```

| | |
| --- | --- |
| `app/` | the screens; the file names are the addresses (Expo Router) |
| `src/core.ts` | rules without React Native: server addresses, notification links, dates, colors (`tests/core.test.ts`); `tests/versions.test.ts` checks that native libraries fit the Expo release |
| `src/session.tsx` | server, sign-in, settings, loading with offline fallback |
| `src/api.ts` | requests and the shape of the answers (`/api/mobile/*`, [docs/api.md](../docs/api.md)) |
| `src/webview.tsx`, `app/signin.tsx` | the server's pages inside the app, and the handover of the device token |
| `src/i18n.ts` | English and Spanish |
| `app.config.ts` | name, bundle id and server, taken from environment variables |

Use the versions that belong to the Expo release: `npx expo install <package>` instead of `npm install`.

License: [MIT](LICENSE). Don't copy code from the rest of the repository into this folder; it has another license.
