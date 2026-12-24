# Lead finder

*Lead finder* in the menu helps an agency win local businesses: find them, check their websites, write to them personally, and move the interested ones into the CRM.

## Find

- **Search** by industry, city and US state. The data comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL: it may be stored and used commercially, with credit). Coverage varies by city, some entries are old, and big chains are left out.
- **Import a list** as CSV (`name`, `phone`, `email`, `website`, `address`, `city`, `state`, `zip`).
- **Other tools** send leads with an API key: `POST /api/prospects` with `{"items": [{"name": "…", "website": "…", "phone": "…"}]}`.

Google Maps is not a source on purpose: its terms do not allow saving business names, addresses or reviews.

The search uses two free public Overpass servers: `ovp.dresel.systems`, and `overpass.private.coffee` when the first one is overloaded or down. They are shared by everybody, so now and then both are busy. For heavy use, or to be sure, set `PGHL_OVERPASS_URL` to your own server or to a provider with a key (the [OpenStreetMap wiki](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances) lists some with a free plan); several addresses are separated by commas and asked in that order. Searches run one at a time and are kept for 24 hours.

## Check

*Check website* loads the home page once and looks at 14 points: does it load, https, phone layout, speed, title and description, tap-to-call, contact form, online booking and more. Things the check cannot see (for example on pages built in the browser) are marked as such and do not count. If the business shows an email address on its site, it is filled in.

Every checked business gets a private report page in the account's customer language, with your logo and contact details, to share or link in the email.

## Write

One email at a time, prepared from the findings and meant to be edited. To stay within US rules (CAN-SPAM covers business email too) the app adds your postal address and an unsubscribe link, refuses to send without an address, never writes to anyone who unsubscribed or is marked *Not interested*, and stops at 40 emails a day per account. It sends no text messages: those need consent first.

An answer sets the status to *Replied*. *Create contact and deal* puts the business into the first pipeline.

## API

| Request | What it does |
| --- | --- |
| `GET /api/prospects/industries` | the industries to search for |
| `POST /api/prospects/search` | `{industry, city, region}` → businesses, not saved yet |
| `GET /api/prospects` | the list (`status`, `site=weak` or `none`, `q`) |
| `POST /api/prospects` | adds `{items: […]}`; known ones are skipped |
| `POST /api/prospects/import` | adds a CSV `{csv}` |
| `PATCH`, `DELETE /api/prospects/:id` | change or remove one |
| `POST /api/prospects/:id/audit` | checks the website |
| `GET`, `POST /api/prospects/:id/email` | the prepared text; sends the edited one |
| `POST /api/prospects/:id/contact` | contact, with `{deal: true}` also a deal |

## Code

`server/modules/prospects.ts`, `server/services/prospect-search.ts`, `prospect-audit.ts`, `prospect-texts.ts`, `web/src/pages/Prospects.tsx`, `tests/prospects.test.ts`.
