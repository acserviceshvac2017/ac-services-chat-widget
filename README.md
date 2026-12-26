# AC Services chat widget

Embeddable website chat and lead capture for **AC Services, LLC** (`acservicesllcky.com`). This replaces the Podium website chat button.

## What this app includes

- Public floating widget at `/widget.js`
- Public lead capture at `POST /api/leads`
- Live demo and WordPress install page at `/`
- Passcode-locked owner inbox at `/leads`

## WordPress install

Paste this into WPCode or Insert Headers and Footers, using the live app URL:

```html
<script src="https://<LIVE-APP-URL>/widget.js" defer></script>
```

The demo page builds that snippet from the current hosted origin.

## Environment

- `DATABASE_URL` — provided automatically when the published app has Postgres
- `LEADS_PASSCODE` — owner inbox passcode; `/leads` stays locked until this is set
- `LEAD_WEBHOOK_SECRET` — optional routine Webhook key; when set, new leads are POSTed to the default Grok Bot webhook with `Authorization: Bearer <LEAD_WEBHOOK_SECRET>`
- `LEAD_WEBHOOK_URL` — optional override for the default webhook URL; forwarding still never blocks the lead save

## Local development

```bash
env -u DATABASE_URL npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Local runs use PGlite in `.pglite/`. If `LEADS_PASSCODE` is unset on this machine, `/leads` shows a local preview passcode so the inbox can be tested. The published app never does that and stays locked until the real secret is configured.
