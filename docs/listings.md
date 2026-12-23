# Business listings

*Business listings* in the menu keeps a client's name, address, phone, website and opening hours the same everywhere customers look: Google, Apple Maps, Bing Places, Yelp, Facebook, Nextdoor, BBB, Yellow Pages, and ten more directories for certain trades (Angi, Thumbtack, Houzz, Healthgrades, Zocdoc, Tripadvisor, OpenTable, Avvo, Zillow, Foursquare).

## How it works

1. **Business details.** Enter the correct facts once. Before the first save the page shows what the account settings know; with a connected Google Business Profile, *Fill empty fields from Google* takes the rest.
2. **Directories.** Each one has a status (*not listed yet*, *waiting for verification*, *listed*, *not used*), the link to the listing, a note, links to find and manage it, and the facts ready to copy.
3. **Compare.** The app names what is wrong or missing. Spellings count as equal (`Street` = `St`, `North` = `N`, `LLC`, phone formats). When the business details change, every stored check is judged again by itself. After 90 days a check is marked as old.
4. **Create tasks** makes one task per directory that still needs work. **Client report** is a private page in the account's customer language with the score and what differs.

## What is automatic and what is not

| | Read | Change |
| --- | --- | --- |
| **Google** | through the Business Profile API | exactly the fields you tick, after a preview of old and new |
| **The client's own website** | the home page, on request | – |
| **All others** | you copy the text of the listing and paste it | by hand, on the directory's own site |

The others are manual because they do not offer an open way in: Yelp gives listing updates to contracted partners, Apple to approved partners, and reading their pages by machine is against the terms of most directories. The app never logs in anywhere and never stores passwords.

Google first has to approve Business Profile API access for your Cloud project (see [self-hosting.md](self-hosting.md)). Connect the profile under *Settings → Reviews*. Google may review a change before it shows it; the app says so when an edit is pending. A day without hours here keeps the hours Google has.

## Score

0–100 over the directories in use: listed and everything compared matches = full, listed but not compared, or something missing = partly, something wrong = little, not listed = nothing. It describes these listings only and does not predict search rankings.

## Permissions

The page belongs to the *Reviews* area. Publishing to Google needs *Settings*.

## API

| Request | What it does |
| --- | --- |
| `GET /api/listings` | details, directories, comparison, score, report link |
| `PUT /api/listings/profile` | saves the business details (`hours`: per day `[["09:00","17:00"]]`, `[]` closed, `null` not given) |
| `PATCH /api/listings/:platform` | `{status, url, note}` |
| `POST /api/listings/:platform/check` | `{text}` copied from the listing |
| `POST /api/listings/google/sync` | reads Google and compares |
| `POST /api/listings/google/import` | fills empty details from Google, `{all: true}` takes everything |
| `POST /api/listings/google/publish` | `{fields: ["phone", "hours"]}` changes them at Google |
| `POST /api/listings/website-check` | compares the client's home page |
| `POST /api/listings/tasks` | one task per open directory |

## Code

`server/modules/listings.ts`, `server/services/listings.ts`, `web/src/pages/Listings.tsx`, `tests/listings.test.ts`.
