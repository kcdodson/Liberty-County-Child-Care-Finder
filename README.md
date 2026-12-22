# Liberty County Child Care Answers

A static, multi-page website answering the questions parents search about
licensed child care in **Dayton, Cleveland, and Liberty County, Texas only**:
openings and waitlists, infant/toddler/preschool/after-school care, daycare
cost, Texas CCS subsidy help, checking a Texas child care license, Texas
staff-to-child ratios, types of care, tour questions, enrollment documents,
hours for commuters and shift workers, Dayton ISD and Cleveland ISD family
questions, summer care, home daycare vs center, policies, special needs,
a Spanish-language summary, an enrollment checklist, local demand-vs-supply
data, a glossary, and an FAQ.

It is an information and parent-request resource. It is **not** a child care
provider, finder, directory, or matching service, and it does not guarantee
openings, pricing, subsidy eligibility, or enrollment. Every page has a
tap-to-call phone number and a lead form (or a call-to-action to the form)
where parents can request child care information. With the parent's explicit
consent, their contact details and care needs may be shared with local child
care providers, who may call, text, or email about openings, tours, pricing,
and enrollment.

## Structure

- One directory per page, each with an `index.html` containing the full
  crawlable content, a unique title/meta description/canonical/Open Graph/
  Twitter tags, one H1, breadcrumbs, JSON-LD structured data (WebPage or
  Article, BreadcrumbList, FAQPage where the page has FAQs, plus WebSite,
  Organization, and Service on the home page), internal links, the phone
  number, and the lead form or lead CTA. 30 pages total.
- `assets/site.css` and `assets/site.js`: shared styles and behavior
  (mobile menu, phone-number config, lead form submission).
- `assets/config.js`: **the one config file** (see below).
- `sitemap.xml`, `robots.txt`, `llms.txt`: real files at the site root.
- `404.html`: not-found page. `.nojekyll`: lets GitHub Pages serve the
  files as-is.
- All internal links are relative, so the site works at a domain root or
  under a subpath (for example a GitHub Pages project site).

There is no build step and no database. Edit the HTML directly.

## Before you publish: two placeholders to replace

### 1. Production domain

Canonical URLs, Open Graph URLs, JSON-LD URLs, `sitemap.xml`, `robots.txt`,
and `llms.txt` currently use the placeholder domain:

```
https://your-domain.example
```

Replace every occurrence with your real production origin (no trailing
slash), for example:

```sh
grep -rl "your-domain.example" . | xargs sed -i "s|https://your-domain.example|https://www.yourdomain.com|g"
```

(on macOS, use `sed -i ''` instead of `sed -i`.)

### 2. Phone number

The site shows the placeholder number **(936) 555-0147**
(`tel:+19365550147`). To change it:

1. Update `phoneDisplay` and `phoneHref` in `assets/config.js`. The
   JavaScript applies the configured number to every phone link on load.
2. Also find-and-replace the old number in the HTML so search engines and
   visitors without JavaScript see the real number:

```sh
grep -rl "555-0147" . | xargs sed -i "s/(936) 555-0147/(936) 555-0100/g; s/+19365550147/+19365550100/g; s/+1-936-555-0147/+1-936-555-0100/g"
```

(Use your real number in place of the `555-0100` example above. The
`+1-936-555-0147` form appears in the JSON-LD structured data.)

## How lead form delivery works (Web3Forms)

Every lead form submits to [Web3Forms](https://web3forms.com) using the
access key in `assets/config.js`. Web3Forms emails each submission to the
inbox tied to that access key, with the subject "New Liberty County child
care lead" and fields for parent name, mobile phone, email, ZIP, preferred
city (Dayton, Cleveland, or elsewhere in Liberty County), child age group,
care type, desired start date, hours needed, CCS subsidy interest, notes,
source page, submission time, and the parent's consent record. If the parent
gave an email address, it is set as the reply-to.

- The access key is designed to be embedded in public forms; it lives in
  `assets/config.js` only, so rotate it there if you ever need to.
- The form validates name, 10-digit phone, 5-digit ZIP, and the consent
  checkbox in the browser, and includes a honeypot field for bots.
- If delivery fails, the visitor sees an error with the phone number
  instead of a fake success message.
- This static version has no lead database or owner lead list; the
  Web3Forms email is the record of each lead. Keep those emails.

## Deployment

### GitHub Pages

Push this folder to the repository, then in the repo go to
**Settings → Pages** and deploy from the `main` branch, root folder.
The site will be served at `https://<username>.github.io/<repo>/` until you
add a custom domain (Settings → Pages → Custom domain, plus a `CNAME` file
containing the domain). Relative links mean the subpath works as-is; update
the placeholder domain (above) to whichever URL you want search engines to
treat as canonical.

### Cloudflare Pages

Create a Pages project from the repository with **no build command** and
output directory `/` (the repo root). Add your custom domain in the project
settings, then update the placeholder domain to match.

### Vercel

Import the repository as a static project: framework preset "Other", no
build command, output directory `.` (the repo root). Add your custom domain
in project settings, then update the placeholder domain to match.

## Content notes

- Figures are dated snapshots (November and December 2026) with sources
  linked on each page. Update them as new data is published, and bump the
  "Last updated" date and the sitemap `lastmod` values when you do.
- Scope is deliberately limited to Dayton, Cleveland, and Liberty County,
  Texas. Texas-wide topics (HHSC licensing, ratios, CCS) are framed for
  Liberty County parents.
- Designed & built by Thread & Pixel.
