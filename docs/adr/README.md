# Architecture Decision Records

Each file here records one significant decision: its context, the options considered, the choice and its consequences. Rules in CLAUDE.md, `.claude/rules/` and the skills cite the decision they come from as `(ADR-NNNN)`. Merging an ADR's PR accepts it. From then on it is never edited; a new one supersedes it. An empty status means the decision is in force. How to write and supersede them: the `adr` skill (`.claude/skills/adr/SKILL.md`), template in [0000-template.md](0000-template.md).

| ADR                                                          | Title                                                                   | Status             |
| ------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------ |
| [0001](0001-record-architecture-decisions.md)                | Record architecture decisions                                           |                    |
| [0002](0002-pocket-id-for-identity.md)                       | Pocket ID for identity, sessions in SQLite                              |                    |
| [0003](0003-roles-in-the-app.md)                             | Roles live in the app and are enforced in the hook                      | superseded by 0008 |
| [0004](0004-sqlite-with-queued-writes.md)                    | SQLite via Prisma 8, with all writes queued through transaction()       |                    |
| [0005](0005-oxlint-only.md)                                  | Lint with Oxlint only, no ESLint                                        | superseded by 0050 |
| [0006](0006-stories-instead-of-e2e.md)                       | Component tests as Storybook stories, no E2E tests                      |                    |
| [0007](0007-ui-primitives-package.md)                        | UI primitives in a workspace package                                    |                    |
| [0008](0008-admin-pinned-by-subject.md)                      | Roles live in the app; the first admin is pinned by OIDC subject        | superseded by 0033 |
| [0009](0009-soft-delete-middleware.md)                       | Soft delete through a Prisma middleware                                 |                    |
| [0010](0010-storybook-mcp-review.md)                         | Review UI changes through Storybook's MCP review page                   |                    |
| [0011](0011-rehearsal-series-rolling-rows.md)                | Rehearsal series: stored rule with rolling rows                         |                    |
| [0012](0012-files-on-disk.md)                                | Uploaded files on disk under `DATA_DIR`, one upload per request         |                    |
| [0013](0013-white-label-branding.md)                         | White-label branding through runtime theme variables                    |                    |
| [0014](0014-profile-pictures-from-pocket-id.md)              | Profile pictures come from Pocket ID and are copied on login            |                    |
| [0015](0015-product-name-gaffa.md)                           | Product name Gaffa                                                      |                    |
| [0016](0016-touch-icon-rendered-with-resvg.md)               | Home-screen icon rendered to PNG with resvg                             |                    |
| [0017](0017-uploaded-app-icon.md)                            | Uploaded app icon replaces the favicon and home-screen icon             |                    |
| [0018](0018-rehearsal-auto-yes-as-real-answers.md)           | Auto-yes for a rehearsal series is stored as real answers               |                    |
| [0019](0019-agpl-license.md)                                 | License: AGPL-3.0-or-later                                              |                    |
| [0020](0020-crew-role.md)                                    | Crew is a role scoped to the gigs a person mixes                        | superseded by 0055 |
| [0021](0021-booking-requests-are-gigs.md)                    | Booking requests are gigs in a `requested` status                       |                    |
| [0022](0022-support-requests-go-to-an-act.md)                | Support requests go to an act, which owns its contacts                  | superseded by 0023 |
| [0023](0023-lineup-rows-are-acts.md)                         | Line-up rows are acts                                                   | superseded by 0024 |
| [0024](0024-entities-are-picked-not-typed.md)                | Venues, bands and tours are picked, never created from typed text       |                    |
| [0025](0025-contacts-stand-alone.md)                         | Contacts stand alone and are assigned to owners                         |                    |
| [0026](0026-festivals-are-yearly-entries.md)                 | Festivals are yearly entries with their own days                        |                    |
| [0027](0027-crew-without-account.md)                         | Sound engineers without an account are crew users without a login       |                    |
| [0028](0028-routes-are-calculated-on-save.md)                | Routes are calculated on save, without a button                         |                    |
| [0029](0029-venues-keep-their-drive-home.md)                 | Venues keep their drive from and to home                                |                    |
| [0030](0030-addresses-are-picked-from-photon.md)             | Addresses are picked from Photon suggestions, never typed               | superseded by 0043 |
| [0031](0031-branded-ids.md)                                  | Every id is a branded type                                              |                    |
| [0032](0032-ledger-is-the-only-source-of-actuals.md)         | The ledger is the only source of actuals                                |                    |
| [0033](0033-combinable-band-roles.md)                        | Band roles combine; crew stays apart                                    |                    |
| [0034](0034-claude-access-through-mcp-with-oauth.md)         | Claude reaches Gaffa through MCP secured by Gaffa's own OAuth           | superseded by 0035 |
| [0035](0035-claude-may-delete-and-upload.md)                 | Claude reaches Gaffa through MCP and may delete and upload files        |                    |
| [0036](0036-fixed-engineer-share-per-gig.md)                 | Finance may fix the sound engineer's share of a gig                     |                    |
| [0037](0037-engineer-before-or-after-band-cut.md)            | The sound engineer is paid before or after the band cut                 |                    |
| [0038](0038-browser-floor-and-polyfills.md)                  | Safari 16.4 is the floor; core-js fills missing JS APIs                 |                    |
| [0039](0039-treasurer-checks-member-invoices-receipt-zip.md) | Treasurer checks, member invoices and receipt ZIP                       | superseded by 0041 |
| [0040](0040-frozen-estimate-follows-its-gig.md)              | A frozen estimate follows edits to its own gig                          |                    |
| [0041](0041-treasurer-checks-with-expenses-paid-later.md)    | Treasurer checks with expenses paid later, member invoices, receipt ZIP |                    |
| [0042](0042-date-and-time-fields-follow-the-app-language.md) | Date and time fields follow the app language                            |                    |
| [0043](0043-addresses-are-picked-from-geoapify.md)           | Addresses are picked from Geoapify suggestions                          |                    |
| [0044](0044-one-flow-creates-every-new-gig.md)               | One flow creates every new gig                                          |                    |
| [0045](0045-temporal-on-the-server.md)                       | The server works with Temporal; the browser never sees it               |                    |
| [0046](0046-zip-files-with-bun-archive.md)                   | ZIP files are built with Bun.Archive                                    |                    |
| [0047](0047-unit-tests-on-bun-test.md)                       | Unit tests run on bun test, stories on Vitest                           |                    |
| [0048](0048-release-with-changesets.md)                      | Release with changesets and semantic versions                           |                    |
| [0049](0049-format-with-bun-fmt.md)                          | Format with bun fmt                                                     |                    |
| [0050](0050-lint-with-bun-lint.md)                           | Lint with bun lint, no ESLint                                           |                    |
| [0051](0051-migrate-on-start-without-the-prisma-cli.md)      | The image migrates on start without the Prisma CLI                      |                    |
| [0052](0052-settled-books-count-no-estimate.md)              | Settled books count no estimate                                         |                    |
| [0053](0053-leaving-frees-only-upcoming-gigs.md)             | Leaving frees only upcoming gigs                                        |                    |
| [0054](0054-forms-save-through-our-own-enhance.md)           | Forms save through our own enhance                                      |                    |
| [0055](0055-crew-see-their-gigs-in-full.md)                  | Crew see the gigs they mix in full, money included                      |                    |
| [0056](0056-several-engineers-and-open-offers.md)            | A gig may have several sound engineers, and crew may answer open offers |                    |
