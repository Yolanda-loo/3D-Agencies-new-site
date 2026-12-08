# Three-D Agencies website

A static, client-side product catalogue that can be served directly from GitHub Pages or opened locally in a modern browser. There is no package manager, build process, backend, or form submission service in this repository. The website uses a small hand-written stylesheet and JavaScript rather than the Tailwind Play CDN, so deployment remains a static-file upload with no compilation step.

## Run and deploy

Open `index.html` in a browser to preview the site. For local testing, serve the repository root with any static HTTP server (for example, `python3 -m http.server 8000`) and visit `http://localhost:8000`. GitHub Pages can publish the repository's existing branch/root source; upload `index.html`, `specials.html`, `app.js`, `site.css`, and the existing `assets/` directory together. No build command or generated output directory is required. The repository does not contain a Pages workflow; verify the Pages source in repository settings before changing deployment configuration.

## Website features

- Responsive catalogue with search and category filters for the actual product categories in the current data: Lugs, Heatshrink, Cable Management, Instruments, and Tools.
- Product details, an in-browser quote list with quantities and indicative listed-price totals, a client-side BOM matcher, and a local catalogue search helper.
- Specials page links the existing promotional PDFs while explicitly warning that dates, prices, terms, and availability have not been verified.
- Accessible mobile navigation, keyboard-operable controls, native dialogs, focus indicators, skip link, and reduced-motion support.

## Important demo limitations and business details

- Product pricing reproduced from the existing catalog is indicative demo content, not a formal quotation. Live prices, stock, specifications, promotion terms, and product suitability must be confirmed with Three-D Agencies.
- Product catalog records live in `app.js`. Image mappings are used only where existing assets appear to match a named product; generic or mismatched images are replaced by a neutral placeholder.
- Quote list data exists only in the current browser session. The “Email quote enquiry” button opens the customer's email app; it does not submit an RFQ or generate a reference on a server.
- The BOM helper and product guide run entirely in the browser and are not an AI service or source of authoritative technical advice.
- No trade application form or legal/policy page is represented. Contact sales using the existing email or telephone links.
- No canonical URL is set because the repository does not establish a verified public site domain.
- Promotional PDF files are existing assets, but their current dates and terms must be verified before an offer is represented as active.

## Existing contact details

- Email: sales@three-d.co.za
- Telephone: +27 (11) 392-3804
