# iPhone and iPad app

A native app for iPhone and iPad, written in React Native with [Expo](https://expo.dev), in `mobile/`. It works with any server that runs this CRM. If you don't want to build an app, the [installable web app](ios-web-app.md) needs no Apple account.

## What it does

- **Home:** unread messages, tasks due, appointments, missed calls, leads, deals, revenue, unpaid invoices.
- **Inbox:** all channels, reply by the channel you choose, call with one tap.
- **Tasks, calendar, contacts, deals:** add and finish tasks, confirm or cancel appointments, mark no-shows, add contacts.
- **Quick note:** type or dictate a sentence; the server turns it into a task or a contact note.
- **Everything else** opens as the full web app inside the app.
- English and Spanish, light and dark, your agency's name and color, one or all client accounts, Face ID lock, notifications with a number on the icon.

People sign in on the server's own page, so passwords, two-factor codes and Google or Microsoft sign-in work as in the browser. The app keeps only a token for this device in the iPhone's keychain. A device can be signed out under *My account → Devices (app)*.

## What you need

| | |
| --- | --- |
| Your CRM | online, with https |
| [Apple Developer Program](https://developer.apple.com/programs/) | 99 USD a year. Enroll as a company if the App Store should show your company name; that needs a D-U-N-S number |
| [Expo account](https://expo.dev/signup) | the free plan includes 15 iPhone builds a month |
| A computer with Node.js 22 | Windows, Linux or Mac. On a Mac you can start without the two accounts, see below |

## Try it on a Mac first

This needs no paid account. Install [Xcode](https://apps.apple.com/app/xcode/id497799835) 26.4 or newer, open it once so it finishes its setup, and install [CocoaPods](https://cocoapods.org) (`brew install cocoapods`). Then:

```bash
cd mobile
npm ci
npx expo run:ios
```

The first build takes a while; then the app opens in the iPhone simulator. Enter the address of your CRM and sign in. For a CRM that runs on the same Mac, enter `localhost:4700`.

To run it on your own iPhone, connect it by cable and use `npx expo run:ios --device`. That needs the Apple Developer Program, because the app includes notifications and Apple doesn't allow those with a free account.

## Build it and put it on your iPhone

1. Get the project ready:

   ```bash
   cd mobile
   npm ci
   npx eas-cli@latest login
   npx eas-cli@latest init        # shows a project id
   ```

2. Put your own values into `eas.json`, inside `"production"`:

   ```json
   "production": {
     "autoIncrement": true,
     "env": {
       "APP_NAME": "Your CRM",
       "APP_BUNDLE_ID": "com.yourcompany.crm",
       "APP_SERVER_URL": "https://crm.yourcompany.com",
       "APP_PRIVACY_URL": "https://yourcompany.com/privacy",
       "EAS_PROJECT_ID": "the id from step 1"
     }
   }
   ```

   `APP_SERVER_URL` ties the app to your server. Leave it out and people type their email or server address first.
3. Replace `assets/icon.png` (1024 × 1024, no transparency) and `assets/splash.png` with your logo.
4. Build and send it to Apple. Expo asks you to sign in with your Apple ID and creates the certificates:

   ```bash
   npx eas-cli@latest build --platform ios --profile production
   npx eas-cli@latest submit --platform ios
   ```

5. In [App Store Connect](https://appstoreconnect.apple.com), open *TestFlight*, add yourself as a tester and install the app with Apple's TestFlight app. That is enough for you and your team; the App Store is a separate step.

## Notifications

They go from your server straight to Apple. Until this is set up, the switch in the app stays off and says why.

1. In your Apple Developer account, under *Certificates, Identifiers & Profiles → Keys*, create a key with **Apple Push Notifications service**. Download the `.p8` file; Apple lets you do that once.
2. Copy the file into the server's data folder. In the folder with `docker-compose.yml`:

   ```bash
   chmod 644 AuthKey_XXXXXXXXXX.p8
   docker compose cp AuthKey_XXXXXXXXXX.p8 gohigh:/data/apns.p8
   ```

3. Add this to the server's `.env`:

   ```bash
   PGHL_PUSH_MODE=own
   PGHL_APNS_KEY=/data/apns.p8
   PGHL_APNS_KEY_ID=XXXXXXXXXX      # shown next to the key
   PGHL_APNS_TEAM_ID=XXXXXXXXXX     # shown under Membership
   PGHL_APNS_TOPIC=com.yourcompany.crm
   ```

   The topic is your `APP_BUNDLE_ID`. Run `docker compose up -d` to apply it. Builds from TestFlight and the App Store use Apple's production service, so leave `PGHL_APNS_SANDBOX` unset.
4. In the app: *More → Settings → Notifications*.

By default a notification only says "New message" or "New task". An admin can allow short previews (see [apps.md](apps.md#push)).

## App Store

- Apple rejects apps that are only a website ([guideline 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)). Mention the native inbox, tasks, calendar, Face ID and notifications in the review notes.
- Give the reviewers a login to a server with example data, and a privacy policy address.
- **An app per client:** guideline 4.2.6 wants apps made from a template to be submitted by the client, under the client's own developer account. One app that all your clients sign in to is allowed.
- An app for your own team or a few clients can stay in TestFlight or use Apple's unlisted or custom app distribution.

## License

The app was written for this fork and has its own [MIT license](../mobile/LICENSE), not the AGPL of the server. The terms of Apple's App Store are widely considered to conflict with the GPL family, and only the copyright holders can allow it anyway. So don't copy code from the rest of this repository into `mobile/`. This is not legal advice.

## What was checked

GitHub checks the types and runs the tests on every change, and compiles the app for the iPhone simulator after a merge into `main` (`.github/workflows/mobile.yml`). The screens and the sign-in were also run in a browser preview against a real server. **Not tested yet: a real iPhone**, Face ID, notifications from Apple and a TestFlight build. These need your Apple account.

Not included: sharing into the app from other apps, Home Screen widgets, making calls inside the app, and saving files that the full web app offers for download.
