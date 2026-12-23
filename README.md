# GoAlto CRM

**A self-hosted CRM for agencies and their local-business clients, in English and Spanish and set up for the United States.** It replaces tools like GoHighLevel: contacts, pipelines, one inbox for every channel, booking, websites and funnels, automations, invoices, reviews, courses and an AI assistant, with unlimited client accounts on your own server.

GoAlto CRM is a fork of [HyperLevel](https://github.com/BAISESYSTEMS/GoHyperLevel) by BAISE SYSTEMS and its contributors. The core is their work; this fork adds the parts below.

![Dashboard of a client account](docs/assets/fork/dashboard.png)

[Install](#install) · [What this fork adds](#what-this-fork-adds) · [All features](docs/features.md) · [Phone apps](#phone-apps) · [Documentation](#documentation) · [License](#license)

## What this fork adds

| | |
| --- | --- |
| **English, Spanish and more** | The app, client-facing pages, emails, templates and legal page drafts come in English and Spanish. English is the default; each client account can use Spanish for its customers. The app's own screens also come in French, Portuguese, Italian, Turkish, Indonesian, Hindi, Japanese, Korean, Arabic and German. |
| **United States defaults** | Dollars, US dates and phone numbers, sales tax, a profit calculator with US taxes, and [ACH bank payments](docs/ach.md) with NACHA files. |
| **[Industry starter kits](docs/industry-kits.md)** | Ten ready-made client accounts (home services, roofing, cleaning, dental, med spa, restaurant, real estate, law, gym and more) with website, booking, pipeline, automations and a launch checklist. |
| **[Lead finder](docs/prospects.md)** | Search local businesses by industry and city, check their websites, send a personal email with a report. |
| **[Business listings](docs/listings.md)** | Keep name, address, phone and hours the same on Google, Apple Maps, Bing, Yelp, Facebook and more, with a report for the client. Google can be updated from the app. |
| **[iPhone app](docs/ios-app.md)** | React Native app for iPhone and iPad: inbox, tasks, calendar, contacts, deals, Face ID and notifications. |
| **Light, dark and color palettes** | A quick switch and palettes to choose from, per person. |

| Business listings | Industry starter kits |
| --- | --- |
| ![Business listings](docs/assets/fork/listings.png) | ![Industry starter kits](docs/assets/fork/industry-kits.png) |

## Install

You need a Linux server with 4 GB of memory, [Docker](https://docs.docker.com/engine/install/), and a domain that points to the server. Ports 80 and 443 must be free.

```bash
git clone https://github.com/yonisantiago/GoAltoCRM.git && cd GoAltoCRM
cp .env.example .env            # set PGHL_BASE_URL=https://crm.example.com and PGHL_DOMAIN=crm.example.com
docker compose --profile caddy up -d --build
```

The first start builds the app and takes a few minutes. Then open your domain and create the admin account right away: the setup page is open until someone does. If another web server already runs on the machine, leave out `--profile caddy` and point it to port 4700; see [self-hosting](docs/self-hosting.md).

To update, make a [backup](docs/backups.md) first:

```bash
git pull && docker compose --profile caddy up -d --build
```

Some "create account" links to outside services carry the original project's referral codes and are labeled "Partner-Link". `PGHL_REFERRALS_DISABLED=1` in `.env` turns them off.

### Try it on your computer

With [Node.js](https://nodejs.org) 22.13 or later:

```bash
npm ci && npm run build
npm run demo:seed -- --data-dir ./demo-data
PGHL_DATA_DIR=./demo-data npm start     # http://localhost:4700 · demo@example.com / demo1234
```

## What you connect yourself

The app doesn't include phone numbers, email sending or card payments. You connect your own accounts, for example Twilio for texts and calls, an email provider, Stripe for cards, and an AI key for the assistant. Google and Meta need their own approval before reviews, listings and messages work.

## Phone apps

![iPhone app: home, inbox, tasks and a conversation](docs/assets/fork/iphone-app.png)

- **iPhone and iPad:** the React Native app in [`mobile/`](mobile/README.md). You build it with Expo and your own Apple Developer account; a Mac isn't needed. [Guide](docs/ios-app.md)
- **Android:** the native app in [`android/`](android/README.md) with 13 widgets. [Guide](docs/android-app.md)
- **No app store:** the CRM can also be [added to the Home Screen](docs/ios-web-app.md) from the browser.

## Moving from another tool

GoHighLevel and HubSpot have their own importers. The *Switch over* assistant takes the rest:

| | |
| --- | --- |
| Switching over from | Mailchimp, ActiveCampaign, Kit (ConvertKit), Kajabi, Teachable, Keap, Pipedrive, systeme.io, Klaviyo, Brevo, KlickTipp, ManyChat, Zendesk, Intercom, Salesforce, Zoho CRM, monday.com, ClickUp, Notion, Airtable, Typeform, Calendly, Lexware Office or sevDesk. You see a preview and can do a dry run before anything is imported. |

## AI & MCP

GoAlto CRM speaks the [Model Context Protocol](https://modelcontextprotocol.io) at `POST /mcp` (Streamable
HTTP). Create an agency key (all sub-accounts, read-only or read/write) or a sub-account key under
*Agency → API & MCP*, then connect your AI client:

```bash
# Claude Code / Claude Desktop
claude mcp add --transport http goalto https://crm.example.com/mcp --header "Authorization: Bearer pghla_…"
```

Codex, ChatGPT and other MCP-capable clients use the same URL and bearer key. 340+ tools cover projects,
contacts, companies, custom objects, deals, tasks, the inbox (incl. WhatsApp templates), campaigns and e-mail
templates, social posts and AI shorts, calendars and calls, Google reviews, blog posts, courses, community
posts, attribution, affiliates, reports and dashboards, tickets and help articles, project planning and time
tracking, wiki, team chat, invoices and quotes, sequences, webinars, Canvas boards, Living Boards, undo, SaaS
plans and the audit log. Every tool calls the regular REST API internally – permissions, validation and the
audit log apply unchanged. The live list comes from `tools/list`; the tools of each feature are named on its
page, the core ones in [docs/api.md](docs/api.md#mcp-server).

**Moving from Claude?** Connect the connector with agency scope and ask Claude to call `ghl_import_claude_project` in a
claude.ai project (instructions, knowledge files and chat links become a sub-account) or `ghl_upload_files` in a Claude Code
repository; `ghl_api` reaches every other route with the connection's own rights – see
[docs/ai-tools.md](docs/ai-tools.md#claude-projekte-umziehen).

The built-in **AI assistant** (per sub-account, your own Anthropic key, monthly limit) suggests replies,
summarises threads, answers website chats with hand-off to your team, drafts e-mails and powers the **AI
phone agent** that books appointments over Twilio. Details: [docs/ai-assistant.md](docs/ai-assistant.md).

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    B[Browser · React SPA / PWA]
    A[iPhone and Android apps]
    M[AI clients via MCP]
    Z[Zapier · Make · n8n]
  end
  subgraph HyperLevel["GoAlto CRM – one Node.js 22 process"]
    R[HTTP router · auth · guards]
    MOD[Modules registry<br/>CRM · inbox · workflows · funnels · helpdesk · reports · …]
    T[Scheduler tick<br/>waits · reminders · syncs · backups]
  end
  DB[(SQLite<br/>node:sqlite)]
  B & A & M & Z --> R --> MOD --> DB
  T --> MOD
  MOD -. your credentials .-> X[SMTP/IMAP · Twilio · Meta · Stripe · Google/Microsoft · Anthropic · Postiz · OpenShorts]
```

- **Server:** TypeScript on Node.js 22 with the built-in `node:sqlite` – no ORM, no external database.
  Each feature is a module (`server/modules/*.ts`) with its own migrations and routes, registered in
  `server/modules/index.ts`; modules cooperate through hooks on `app.services` (workflow actions, MCP tools,
  report sources, catalogue entries …), so a missing module never breaks the core.
- **Web:** React 19 + Vite single-page app under `/app`, public pages (funnels, booking, portal, help center)
  rendered on the server.
- **Tests:** 4,500+ vitest unit and end-to-end API tests run against a real in-memory app.
- **Deploy:** one Docker image (multi-arch, ~70 MB), data on one volume.

Read more in [docs/architecture.md](docs/architecture.md) (German) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentation

**[Documentation home](docs/README.md)** ([Deutsch](docs/README.de.md), [German README of the original project](README.de.md)) – all guides grouped by topic. Pages marked (DE) are only in German so far; most others also have a German version (*Deutsch* at the top of the page).

| | |
| --- | --- |
| API & integrations | [REST API & MCP](docs/api.md) · OpenAPI at `/api/openapi.json` · [AI tools: Codex, ChatGPT, Claude](docs/ai-tools.md) · [A2UI: interfaces the AI draws](docs/a2ui.md) · [workflow actions & triggers](docs/workflow-actions.md) · [AI workflow builder](docs/workflow-ai.md) · [integrations, REST hooks, HubSpot import (DE)](docs/integrations.md) · [connectors & Composio](docs/connectors.md) · [Nango](docs/nango.md) · [external MCP servers](docs/mcp-client.md) · [channels & providers](docs/channels.md) · [Funnel & Website AI](docs/site-ai.md) · [custom values](docs/custom-values.md) · [AI Studio](docs/ai-studio.md) |
| Features | [invoicing](docs/invoicing.md) · [SEPA direct debit & transfer files](docs/sepa.md) · [back office](docs/backoffice.md) · [sales](docs/sales.md) · [telephony](docs/telephony.md) · [voice](docs/voice.md) · [team inbox](docs/team-inbox.md) · [team calendars](docs/team-calendars.md) · [booking rules](docs/booking.md) · [mailbox sync](docs/mailbox-sync.md) · [e-mail deliverability](docs/deliverability.md) · [e-mail tracking](docs/email-tracking.md) · [consent & legal](docs/consent.md) · [courses](docs/courses.md) · [forms](docs/forms.md) · [quizzes & certificates](docs/quizzes-certificates.md) · [webinars](docs/webinars.md) · [community](docs/community.md) · [payment plans](docs/payment-plans.md) · [dunning](docs/dunning.md) · [comment to DM](docs/comment-to-dm.md) · [ads manager](docs/ads-manager.md) · [Gewinnrechner](docs/gewinnrechner.md) · [Living Boards](docs/living-boards.md) · [canvas](docs/canvas.md) · [wiki](docs/wiki.md) · [Office](docs/office.md) · [team chat](docs/team-chat.md) · [projects & time](docs/projects.md) · [undo](docs/undo.md) · [Werkstatt & Marktplatz](docs/werkstatt.md) · [switching over (Umzug)](docs/umzug.md) · [AI media](docs/genmedia.md) · [AI providers](docs/ai-providers.md) · [HyperLevel Agent](docs/agent.md) · [knowledge memory](docs/cognee.md) · [sign-in & SSO](docs/auth.md) · [partner links](docs/referrals.md) · [XR](docs/xr.md) · [iPhone & iPad](docs/ios-web-app.md) · [company playbook (HQ)](docs/company-playbook.md) · [social comments](docs/social-comments.md) · [social planner: client approval & evergreen](docs/social-planner.md) · [reputation & review platforms](docs/reputation.md) · [online store & gift cards](docs/store.md) · [payment providers](docs/payment-providers.md) |
| Features | [handbook](docs/handbook.md) · [live collaboration](docs/collaboration.md) · [academy](docs/academy.md) · [helpdesk](docs/helpdesk.md) · [reports](docs/reports.md) · [objects & lead scoring](docs/objects.md) · [growth](docs/growth.md) · [e-mail marketing](docs/email-marketing.md) · [e-mail designer](docs/email-builder.md) · [websites](docs/sites.md) · [SaaS](docs/saas.md) · [Stripe](docs/stripe.md) · [WhatsApp & Meta](docs/meta-channels.md) · [video studio](docs/video-studio.md) · [AI assistant](docs/ai-assistant.md) · [app & push](docs/app.md) · [iPhone app](docs/ios-app.md) · [Android app](docs/android-app.md) · [Todoist](docs/todoist.md) · [bug reports & wishes](docs/bug-reports.md) · [course: running your company](docs/kurs-firma-fuehren.md) · [apps & push relay](docs/apps.md) |
| Deploy & operate | [docs/deploy](docs/deploy/README.md) · [.env.example](.env.example) · [demo mode](docs/demo-mode.md) · [self-hosting reference](docs/self-hosting.md) ([Deutsch](docs/self-hosting.de.md)) · [hosted cloud](docs/cloud.md) · [backups, alerts & status page](docs/backups.md) · [incident runbook](docs/incident-runbook.md) · [landing page](docs/landing.md) · [performance & sizing](docs/performance.md) · [security](docs/security.md) · [security review](docs/security-review-2026-10.md) · [architecture](docs/architecture.md) |
| Customize | [appearance, themes, icon packs, logos](docs/theming.md) · [UI language & translating](docs/translating.md) |
| US & local business | [business listings](docs/listings.md) · [lead finder](docs/prospects.md) · [industry starter kits](docs/industry-kits.md) · [ACH bank payments](docs/ach.md) |
| Project | [full feature list](docs/features.md) · [roadmap](docs/roadmap.md) · [changelog](CHANGELOG.md) · [contributing](CONTRIBUTING.md) · [contributor license agreement](CLA.md) · [security policy](SECURITY.md) · [partner program](docs/partner-program.md) |

## Development

```bash
npm run dev          # server and web app, reloads on change
npm run typecheck && npm test
npm run i18n:check   # every text in English and Spanish
npm run docs:check
```

The iPhone app has its own project and checks in [`mobile/`](mobile/README.md). German is the source language of the code; how texts are translated is in [translating](docs/translating.md). Rules for modules are in [CONTRIBUTING.md](CONTRIBUTING.md), and security issues go to [SECURITY.md](SECURITY.md).

## License

GoAlto CRM is free software under the [GNU Affero General Public License v3.0](LICENSE), like the project it is based on. You may use it for your business, sell access to it and change it. If you run a changed version for others over a network, you must offer them its source code. Copyright notices and third-party licenses are in [NOTICE](NOTICE).

The iPhone app in `mobile/` was written for this fork and has its own [MIT license](mobile/LICENSE).

"GoHighLevel" and "HubSpot" are trademarks of their owners. This project isn't affiliated with them or with BAISE SYSTEMS.
