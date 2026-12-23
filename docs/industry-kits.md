# Industry starter kits

Ten ready-made accounts for local businesses, in English and Spanish: HVAC, plumbing and electrical · roofing and contractors · cleaning · dental and medical · med spa and salon · restaurant and catering · real estate · law firm · gym · auto repair.

Each kit brings a website (home, contact, booking, legal pages), a booking calendar with reminders, an inquiry form, a pipeline, five or six automations, message templates, a dashboard and a checklist of what to do before going live.

## Load a kit

- **New client:** *Agency → New client → Starting point* and pick the industry.
- **Existing account:** *Agency → Snapshots → Industry starter kits*. *Preview website* shows the site first.

The language follows the account's customer language. Automations arrive as drafts: test them, then turn them on.

## Before going live

The texts avoid claims the owner would have to prove (licences, years, guarantees, reviews). Check every service and answer anyway, set opening hours, generate the legal pages, and connect email and phone. Text messages in the US need A2P 10DLC registration. The dental, med spa, law and real estate kits come with a note about the rules of their industry; none of the forms asks for medical or case details.

## Add or change a kit

Content: `server/services/industry-kits-data.ts` (every text is `[English, Spanish]`). Frame: `server/services/industry-kits.ts`. Test: `tests/industry-kits.test.ts` loads every kit in both languages.
