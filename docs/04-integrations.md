# 04 — Integrations

The site has one working external integration and three placeholders. Everything a lead does on the site currently flows through a single form.

---

## 1. Contact form → Formspree

**Status:** Working, but on a temporary endpoint.
**File:** `src/components/sections/ContactForm.tsx`
**Endpoint:** `https://formspree.io/f/mdaqdywp`

The form posts `FormData` with `Accept: application/json`, shows a "Sending…" state while in flight, and swaps to a success panel with a "Send another message" reset button on a `2xx` response.

### Fields

| Name | Label | Required |
| --- | --- | --- |
| `fullName` | Full name | Yes |
| `company` | Company | No |
| `email` | Work email | Yes |
| `message` | What do you need help with? | Yes |

### Open items

The source carries the comment `// Replace with the real endpoint later` — the current form ID is a placeholder.

- Which Formspree account owns form `mdaqdywp`? `_TBD_`
- Where do submissions get delivered? `_TBD_`
- Is the endpoint moving to a different form, or a different provider entirely? `_TBD_`

Two things to fix when you do the swap:

1. **Move the endpoint into an environment variable** (`NEXT_PUBLIC_FORMSPREE_ENDPOINT`) so it is not hardcoded in the bundle. There is currently no `.env` file — you will need to create one and document it in the README.
2. **Handle failures visibly.** A non-`2xx` response only writes to `console.error`; the visitor sees the loading state stop and nothing else. Add an error message.

---

## 2. Calculator lead capture

**Status:** Not implemented.
**File:** `src/components/sections/SavingsCalculator.tsx`

The results card shows an email input and an "Email me the report" button. The input has no state binding and the button has no handler. A visitor who fills it in and clicks gets no response, and the email address is discarded.

To ship this you need decisions on:

- Where the address goes — same Formspree form, a second form, or a CRM/email tool? `_TBD_`
- What "the report" actually is — a PDF, an email with the numbers, or just a follow-up from sales? `_TBD_`
- Whether the calculator inputs (hours, rate, role, computed savings) should be sent along with the address `_TBD_`

If the answer is "same as the contact form," the fastest path is to reuse the `handleSubmit` pattern from `ContactForm.tsx`.

---

## 3. Calendar booking

**Status:** Active via Calendly in-page popup modal (`CalendlyModal.tsx` and `CalendlyContext.tsx`).
**File:** `src/config/constants.ts` (`CALENDLY_URL`, `CALENDLY_EMBED_URL`)
**Endpoint:** `https://calendly.com/tescalante-vvbridge/30min`

Connected across primary CTAs via `useCalendly()`:
- `Navbar.tsx`: "Book a call" buttons (desktop and mobile dropdown) open the in-page popup modal.
- `ContactForm.tsx`: "Prefer to book directly?" card "Open calendar →" button opens the in-page popup modal.
- `EstimatorForm.tsx`: Hero "Book Your Free Discovery Call" CTA opens the in-page popup modal.

---

## 4. Analytics

**Status:** Google Tag Manager and Google Ads lead tracking installed. The sections above describe older integrations and should be checked against the current source before use.

`src/app/layout.tsx` loads GTM through `@next/third-parties/google`, using `NEXT_PUBLIC_GTM_ID` with fallback `GTM-WZMZC3ST`.

- Google tag: `AW-18498223483`, triggered on **Initialization - All Pages**.
- Google Ads conversion: **Lead - Estimating Support**, ID `18498223483`, label `iqWiCNzY4ZsdEPv60fRE`, triggered by the custom event **generate_lead**.
- The estimating-support landing page sends `{ event: "generate_lead", lead_type: "estimating_support" }` only after `/api/intro-call` returns success.
- The estimating-support form uses four steps: contact details (name, work email, optional U.S. phone), support model, contractor type, and estimating software. It submits to `/api/intro-call`, retaining the existing redundant Formspree delivery. The API permits an empty company. No phone number is fabricated. Conversion success still depends on the API response, not clicks or form visibility.
- On `/services/estimating-support`, navigation contact/booking links and the hero discovery-call CTA target `#estimating-inquiry`. The external Calendly link remains disconnected. The page offers dedicated estimators and project-based takeoff support, confirmed by the business on October 27, 2026. On November 3, the hero CTA was changed from a no-op button to an anchor so visitors can reach the existing form.
- The general contact form sends `{ event: "generate_lead", lead_type: "general_contact" }` only after Formspree returns success. This source change must be deployed before that path is measured in production.
- Do not include names, email addresses, phone numbers, or message contents in these events. Failed submissions and career applications must not emit a business lead event.

Validate changes with Tag Assistant: page load should fire the Google tag without a lead conversion; one successful customer form submission should fire one lead conversion. GTM container publication and website source deployment are separate steps.

---

## Structured data and SEO plumbing

The canonical domain is `https://www.vvbridge.net`. Per-page metadata, canonical URLs, social previews and the sitemap share the registry in `src/lib/seo.ts`. Root JSON-LD identifies the Organization and WebSite; page data describes WebPage, BreadcrumbList and relevant services. The estimator landing is now `index,follow`; `/services/remote-estimators` is the indexable service overview. See [08-seo.md](08-seo.md) for maintenance and verification.

---

## Direct contact details on the site

These appear as static text in `ContactForm.tsx` and are the only real contact channels currently working:

- **Email:** `info@vvbridge.net` (plain text — not a `mailto:` link)
- **Phone:** +1 (718) 650-6786 (linked as `tel:+17186506786`)


## Estimating landing update — November 16, 2026

`/services/estimating-support` now reproduces the supplied `VVB_Estimators_LP_coordinated.html`. `EstimatingLanding.tsx` holds the server-rendered content, `EstimatorForm.tsx` the four-step form, and `LandingInteractions.tsx` the CTA scrolling, allowlisted keyword matching and mobile sticky visibility. The CSS module scopes the supplied colors, typography, responsive rules and animation timings to this route. Embedded reference images were extracted to `public/estimating/`.

`SiteExperience.tsx` omits the global navbar, global footer and legacy page styling only for this exact route. The landing retains the reference’s compact logo/call header. Its original `noindex` setting was replaced by `index,follow` in the November 25 SEO review. Its CTA anchors return to the form and preselect a model where supplied. UTM values, gclid and landing URL accompany the lead in process details. The reference’s mailto submission and placeholder tracking scripts are replaced by the existing delivery and `generate_lead` conversion event. No personal contact data is added to analytics events.

Verification: changed-file ESLint passed; a temporary isolated webpack build passed for all 27 pages; generated HTML confirmed navigation absent on the landing and present on the homepage. Formatting checks covered optional U.S. phone inputs and image paths. Full-repository lint remains blocked by 17 pre-existing errors outside this change. No server was started and no lead was submitted. Browser visual review remains pending.

The coordinated landing was reapplied onto the fetched `origin/main` revision `2caee4c` (UpdatedDesign). It reuses the existing DM Sans and Manrope font variables from the current root layout, without replacing the updated site layout or navbar.

After updating to origin/main: TypeScript and isolated build passed (29 pages); full lint passed with 0 errors and 13 existing warnings. Generated HTML confirmed the global navigation is absent only on estimating-support and the page has only its own footer. Local landing files and images match the pre-update backup, with only scoped font-variable integration adjusted.

Contact details are now the first step. Continue validates contact data locally, then visitors select the model, trade and software. Only the final confirmation submits the complete lead and can emit a conversion. Model-specific CTAs preselect the model without skipping contact details. The hero savings badge and free-replacement check background use the landing’s blue token. A mocked flow test confirmed there is no request or conversion on the contact/selection steps.

## Advertising entry alignment — December 14, 2026

The existing estimating landing now reads the allowlisted `trade` query parameter on the server. `trade=roofing` introduces roofing support and preselects the Roofing trade. `trade=takeoff` introduces construction takeoff services and preselects project-based support. Other values retain the existing construction-estimator entry. Explicit roofing/takeoff copy takes precedence over `kw` or `utm_term` headline personalization.

The estimating form now displays contact details, support model and contractor trade in one compact view. Project-based takeoffs also require a short project scope and accept an optional target bid deadline in that same view. Both values go into `processDetails` in the existing `/api/intro-call` and redundant Formspree deliveries. The submit label and success message describe scope review and a quote, rather than promising estimator profiles. Model-specific CTAs switch the form while preserving contact and project details. Dedicated-estimator requests retain the profile workflow.

Successful submissions retain `generate_lead` with `lead_type: estimating_support` and add the non-personal `lead_model` value (`project_takeoff`, `dedicated_estimator` or `other`). Errors, intermediate steps and repeated submits after success do not emit a conversion. No GTM container or Google Ads settings were changed.

The property-management hero now offers **Get Property Management Profiles** alongside **Book a discovery call**. The profile action reuses the existing specialist finder with Property management preset as both need and industry. Visitors supply team size, timing and work email; the existing Formspree submission and conversion event remain in use. The bottom CTA explains this same route.

### Compact forms — December 14, 2026

Both multi-step lead components (`EstimatorForm` and the shared `SpecialistFinder`) now use a single view and a single submit action. Native selects retain all support-model, trade, support-need, industry, team-size and timing options. Names, email, optional phone, project scope and optional deadline retain their previous requirements. Existing one-page contact and application forms are unchanged.

The estimating layout pairs name with optional phone; email, support type and trade get full-width rows to keep long options readable on phones. Only project-based support reveals the two project fields. The finder shows its four selections and work email together, including editable presets. It uses two columns on larger screens and stacked controls on phones, with at least 44px control heights. Step counters, progress bars and Continue/Back buttons were removed. Keyboard focus trapping includes selects, and successful submissions move focus to the existing confirmation. Delivery endpoints, payload values and conversion events remain the same; duplicate submission protection applies to both components.

### Visible property-management form — December 14, 2026

The property-management hero now renders `SpecialistFinder` in inline mode, beside the headline on desktop and directly after the introduction on smaller screens. It retains the four support selections and required work email, the Property management presets, Formspree delivery and the existing `generate_lead` success event. It does not lock scrolling, trap keyboard focus or autofocus a field when the page loads.

Profile and role links within this landing now target `#property-inquiry`. They scroll to the visible form and update the support/industry presets while preserving email, team size and timing. Discovery-call booking remains available beside the profile CTA. The shared modal finder remains available elsewhere and through the global navigation, using unique field IDs so it can coexist with the inline form. No new response-time claim or contact-field requirement was added.

Verification: full lint passed with zero errors and five existing warnings; production build and TypeScript passed. Browser checks confirmed immediate form visibility, native required-field validation, role-specific presets without data loss, failure/retry behavior, duplicate prevention and one conversion after a successful mocked submission. The generic modal, unique IDs, keyboard focus and booking also passed. Desktop and 390px/320px mobile screenshots were inspected; the form precedes extra links on mobile and the page has no horizontal overflow. All external delivery and analytics requests were intercepted; no real lead was submitted.

Compact-layout verification: production build and full lint passed (zero errors, five existing warnings). Local browser checks covered the roofing/takeoff presets, every estimating option, required/optional fields, model switching without losing input, delivery payloads, API and Formspree failures/retries, duplicate prevention, and exactly one conversion after each successful mocked submission. The shared finder was also checked without presets. Keyboard focus, Escape, desktop layout and 390px/320px mobile widths passed. The standard estimating form measured 505px high and the property finder 620px at 390px width. All external delivery and analytics requests were intercepted; no real leads were sent.

Verification: full lint passed with five existing warnings and no errors; production build and TypeScript passed. Local browser checks covered all three estimating entries, model switching, roofing preselection, project scope validation, payload contents, failure/retry behavior, conversion deduplication, the prefilled property finder and the booking dialog. Desktop and 390px mobile screenshots were inspected. Email/API responses were mocked and external analytics blocked: these checks did not send real leads or validate live inbox delivery.
