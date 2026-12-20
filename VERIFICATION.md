# V4 export — compatibility verification

## Provenance

Sites API confirmed latest saved version 4, with source commit
`c277d8c76a865a6640925c1149a33d3ea9536167`, which is the deployed V4 from the prior task. The local Git checkout matched that full commit SHA. Export was made using Git archive from the confirmed commit. The original source includes every tracked file: 174 files. Source file checksums are listed in SOURCE_SHA256SUMS.txt. The ZIP does not export Git credentials, Git metadata/history, ignored host-local state, production data, or production secrets.

## Independent Cloudflare package

The Sites-specific Vinext build entry and trusted ChatGPT identity headers must not be used directly on a separate Cloudflare public Worker. The independent wrapper serves exact HTML bytes and copied assets; it imports the original application request handler. A verified admin Basic authentication check over HTTPS precedes requests to the inbox and attachment routes. The wrapper never trusts client-supplied Sites authentication headers. An unset or short ADMIN_PASSWORD fails closed. The new configuration names native D1, R2, ASSETS bindings; the account-specific database UUID is an explicit placeholder.

The original Git tree, including original framework dependencies, scripts and configuration, has been retained verbatim in original-sites/. No original page, text, illustration or font was modified. Generated web/ is a byte-for-byte copy of the 15 published HTML pages and 30 public files. The recognized public routes, .html links, relative assets and query parameters are supported. The independent lockfile pins Wrangler 4.92.0 and Miniflare 4.20260515.0 to versions from the original lockfile.

## Executed locally

- Source SHA and file-level equality against the verified Git commit.
- All 15 HTML pages and static assets copied; verified all page/asset bytes via unit tests.
- Existing catalogue check across all five languages: prices, tax-inclusive display, quantities, CTA matching, local references and SVG parsing.
- `npm test`: all 5 tests passed (page routes, static assets, administrator and spoof protections, actual image + synthetic PDF fixture storage/retrieval, invalid file/cross-origin rejection).
- Wrangler `deploy --dry-run`: bundle created; all 45 public files found; DB, BUCKET and ASSETS bindings recognized; no external deployment.
- Wrangler bundle tested in a fresh local Miniflare / workerd runtime using actual emulated D1 and R2: applied schema SQL, submitted a multipart form with existing public WebP sample, checked correct price in D1, retrieved exact stored bytes in R2, verified unauthorized/forged requests rejected and authenticated inbox/download succeeded.
- Secret scan and archive content check; no populated .env/.dev.vars, private key, auth token, database record dump or private file payload included.

## Boundaries

A clean install using the network-free npm cache could not complete because an npm tarball was absent from the cache. Build and runtime tests used the installed Wrangler/Miniflare dependencies, with the same locked versions. The target Mac/Windows or Cloudflare build environment needs access to npm's registry to install dependencies. No remote Cloudflare resources, custom domain, GitHub repository or Resend credentials were provisioned for the owner. Remote end-to-end testing against the owner's account is still required. Basic password authentication is provided for one owner; review rate limits, privacy, spam prevention and backups before public launch. No email delivery integration, online payment or production data transfer was performed.

## Reproduce

From the migration package root, with Node >=22.13.0 and network access to npm:
```bash
npm ci
npm test
npm run test:runtime
```
The second command rebuilds web/ from the original HTML/assets. The third is a dry-run build plus local emulator test, never a cloud publish.
