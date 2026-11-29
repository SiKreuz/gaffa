# Gaffa

Gaffa holds every gig together: a self-hosted gig planner, built for the band. The product name is Gaffa; the band's name, logo and color are settings (ADR-0013, ADR-0015). Each gig holds everything around it: venue, contacts, timetable (with fixed times such as get-in), support acts, tech/backline, deal & tickets with a live income estimate, travel cost (route via Nominatim + OSRM, also across tours of several gigs), hospitality and accommodation. Band members log in through Pocket ID (OIDC, deployed separately); Pocket ID decides who may use the app at all.

The UI speaks German (default) and English through Intlayer dictionaries (`*.content.ts`, `de` + `en`); no visible text is hard-coded. Everything else is English: code, identifiers, routes, query params, element ids, enum and database values, and commits.

This file holds what applies everywhere. Area rules live in `.claude/rules/` (injected by path) and the detail in `.claude/skills/`. A PreToolUse hook blocks editing a file until the skills whose `paths` cover it are loaded. A skill with `paths` only becomes available to the Skill tool after a matching file has been read; before that it is "Unknown skill", so read its `.claude/skills/<name>/SKILL.md` directly instead (the hook counts that as loaded).

| Area                                                      | Skill                                                             |
| --------------------------------------------------------- | ----------------------------------------------------------------- |
| Domain folders, schemas, DTOs, mappers, services, actions | `architecture`                                                    |
| Svelte components and pages                               | `svelte-conventions` (+ the official `svelte:svelte-code-writer`) |
| UI primitives and design tokens (`packages/ui`)           | `design-system`                                                   |
| TypeScript, Zod, naming, comments                         | `typescript`                                                      |
| Unit and service tests                                    | `testing`                                                         |
| Stories (component tests)                                 | `writing-stories`                                                 |
| Visible text, dictionaries, formatting per locale         | `intlayer-i18n`                                                   |
| Contract, migrations, Prisma upgrades                     | `prisma-migrations` (+ `prisma-8` for the API)                    |
| Building a feature end to end                             | `feature-workflow`                                                |
| Restructuring without behaviour change                    | `refactor`                                                        |
| Stacked PRs                                               | `gh-stack`                                                        |
| Architecture decisions (why, options, superseding)        | `adr`                                                             |

## Stack

- Bun for everything: package manager and runtime (dev, tests, production). Never use npm, npx, yarn, pnpm or node.
- Vite+ (`vp`) as the toolchain: Vite for dev/build, Vitest for tests, Oxlint for linting (type-aware), Oxfmt for formatting. Config lives in `vite.config.ts`. No ESLint (ADR-0005).
- SvelteKit 3 + Svelte 5 (runes) + TypeScript 7 (`@typescript/native`; TypeScript 6 stays installed for the Svelte tooling), `@sveltejs/adapter-bun`. SvelteKit config is passed to `sveltekit()` in `vite.config.ts` (there is no `svelte.config.js`).
- SQLite via Prisma 8 (`@prisma/orm-sqlite`). The data contract and migrations live in `prisma/`. The database lives under `DATA_DIR` (ADR-0004).
- Zod for every schema: form inputs and the DTOs sent to the client.
- Tailwind CSS v4.
- `@gaffa/ui` (`packages/ui`, a Bun workspace consumed as source) holds the UI primitives and design tokens, with variants from `tailwind-variants`. The app builds every button, control, card and badge from it (ADR-0007).
- Storybook 10 (`@storybook/sveltekit`, Svelte CSF via `@storybook/addon-svelte-csf`). `@storybook/addon-vitest` runs every story as a test in Chromium (Playwright), with an axe check. Config lives in `.storybook/`.
- All dependencies are pinned to exact versions (`bunfig.toml` sets `exact = true`).

## Commands

There are no `package.json` scripts; tasks live in `vite.config.ts` under `run.tasks` and run with `bunx vp run <task>` (or `vpr <task>` with the global Vite+ CLI).

- `bun install`: install dependencies
- `bunx vp run dev`: apply migrations, then start the dev server (Vite on Bun)
- `bunx vp run test`: unit tests (Vitest on Bun) and story tests (Vitest browser mode in Chromium; run `bunx playwright install chromium` once)
- `bunx vp run test:unit`: only the unit tests, no browser needed
- `bunx vp run test:stories`: only the story tests
- `bunx vp run storybook`: start Storybook on port 6006
- `bunx vp run build-storybook`: static Storybook build in `storybook-static/`
- `bunx vp run check`: format check, lint and type check (`vp check` + `svelte-check --tsgo`)
- `bunx vp run fix`: apply formatting and lint autofixes
- `bunx vp run audit`: audit production dependencies (CI runs it on PRs that change dependencies)
- `bunx vp run build`: production build
- `bunx vp run start`: build and run the production server
- `bunx vp run migrate`: apply database migrations

## Working rules

- Keep it simple. Build only what is asked, no speculative features or abstractions. Iterate later.
- Tests first: write the test, see it fail, then implement until it passes. A new or changed component gets a story with a `play` function, written before the component. No E2E tests (ADR-0006).
- Tests live next to the module under test (`foo.ts` → `foo.test.ts`, importing from `vitest`; `Foo.svelte` → `Foo.stories.svelte`).
- Incidental test data comes from the shared faker factories. Hard-code only the values the test is about.
- Avoid comments unless absolutely necessary. Prefer clear names.
- 2-space indentation everywhere (Oxfmt + `.editorconfig`).
- Run `bunx vp run test` and `bunx vp run check` before every commit; both must pass.
- Commit per feature in small, logical steps, in a useful order. Never one big commit. Larger work goes out as a stack of PRs (`gh-stack` skill).
- Significant decisions (hard to reverse, a dependency or tool, cross-domain) get an ADR in `docs/adr/`; rules cite it as `(ADR-NNNN)`. Check the index before changing a rule, and supersede an accepted ADR rather than editing it (ADR-0001).
- Conventional commit messages: `feat:`, `fix:`, `test:`, `refactor:`, `chore:`, `docs:`, `build:`, `style:`.

## Architecture in brief

- Code is grouped by domain: `src/lib/<domain>/` (schemas, DTO types, pure logic, components) and `src/lib/<domain>/server/` (service, mapper). The `architecture` skill has the layout and the contract.
- Data flows one way: form action → Zod input schema → service → mapper → Zod-validated DTO → `load` → component props. Prisma rows never leave `server/`.
- Import from `src/lib` via the `#lib/*` subpath import with an explicit extension (`#lib/format.js`).
- Mutations use SvelteKit form actions with `use:enhance`. `+server.ts` is only for `/healthz`, `/auth/callback`, the iCal feed `/calendar/[token].ics`, the brand-colored `/favicon.svg` and `/apple-touch-icon.png` (ADR-0016; the uploaded app icon when one is set, ADR-0017), the band logo `/branding/logo` (ADR-0013), the address search `/addresses` (ADR-0030) and GET-only file downloads (ADR-0012).
- Action failures are `fail(400, { section?, errors, values })`, built with `invalid()` from `#lib/server/forms.js` and `failure()` from `#lib/forms.js`; a message for no field goes into `errors._`. Schemas and services return message ids that these helpers translate. On the gig page the section id, the action name and `section` are the same English word.
- Not found is a 404: lookups return `undefined`, updates by id return `false`, and the route calls `notFound("<subject>")` from `#lib/server/forms.js`. Deletes, archives and unlinks are idempotent and never 404 for a well-formed id. Every id is a branded type from `#lib/ids.js` (`GigId`, `UserId`, …), never a plain `string`: posted ids are parsed with `postedId(schema, formData)`, path ids with `routeId(schema, params.id, subject)`, new ones come from `newId(schema)` (ADR-0031).
- Redirects and internal links go through `resolve()` from `$app/paths`; external links use `Link external` from `@gaffa/ui`.
- Environment variables are declared in `src/env.ts` (`defineEnvVars`) and read through `$app/env/private` in `src/lib/server/config.ts`.
- Auth: `hooks.server.ts` validates the session cookie and sets `locals.user`. Every route except `/login`, `/auth/callback`, `/healthz`, `/favicon.svg`, `/apple-touch-icon.png` and the iCal feed `/calendar/[token].ics` (secret per-user token, `isPublicPath()` in `src/lib/user/permissions.ts`) requires a session. Sessions live in SQLite and store only the SHA-256 hash of the token. The OIDC flow (`openid-client`) is wrapped in `src/lib/server/oidc.ts`. Pocket ID is hosted separately and is not part of this repo, not even for development (ADR-0002).
- Roles (`admin`, `editor`, `viewer`, `crew`) live in the app, not in Pocket ID. `requiredAction` in `src/lib/user/permissions.ts` decides centrally in the hook which request needs which permission (every non-GET needs `edit`, except a member's own RSVP and auto-yes, a gig's sleeping spots, joining or leaving one, and taking or leaving a car seat; `/users` needs `manageUsers`). `src/lib/user/permissions.routes.test.ts` pins the access of every route and form action; a new one must be added there. Components hide editing UI with `allowed()` from `src/lib/user/access.svelte.ts`; `Section` and `SectionForm` use `mayPost(action)`, which asks `requiredAction` for the current path. New users start as `viewer`; the Pocket ID user whose `sub` equals `ADMIN_SUBJECT` becomes `admin` on login; the email never grants a role (ADR-0008). A `crew` user is the sound engineer: `Gig.soundEngineerId` points to a user with that role, picked in the Tech section. Crew lack the `band` permission: they read only `/`, `/calendar`, `/more` and the gigs they mix (the hook answers 404 for any other gig), get the money-free `CrewGig` DTO, may join or leave a sleeping spot, and never count as band members (`listMembers` leaves them out) (ADR-0020). A sound engineer without an account is a crew user with no `subject`, created from the Tech section's picker (`?/createEngineer`); it matches no login, and an admin merges it into the person's account on `/users` once they sign in (ADR-0027).
- Database: the file is put into WAL mode once at startup. Prisma's SQLite driver opens a connection per transaction with `foreign_keys=ON` and `busy_timeout=5000`, so all writes go through `transaction()` in `src/lib/server/db.ts`, which queues them. Multi-row deletes need `deleteAll()`; `delete()` removes a single row (ADR-0004). A table with a nullable `deleted_at` datetime is soft-deleted: a middleware turns its deletes into a stamp and hides deleted rows from every read and `update()`; filter on `deletedAt` to see or restore them (ADR-0009).

## Domain rules

- Money is stored as euros (`Float`). Number inputs accept a decimal comma or point in both languages.
- Uploaded files live under `DATA_DIR/attachments/`, `DATA_DIR/band-documents/` and `DATA_DIR/branding/` (the logo: SVG or PNG, at most 512 KB, served with a sandboxing CSP; ADR-0013; the app icon: a square PNG of at least 180 px, served publicly as the favicon and home-screen icon; ADR-0017), written and removed only through `src/lib/attachment/server/attachmentStore.ts`; path segments are ids, never user input. One file per request, at most 25 MB (ADR-0012).
- Profile pictures come from Pocket ID's `picture` claim, copied on login to `DATA_DIR/avatars/<userId>` and served by `/avatars/[id]`; the app has no upload for them (ADR-0014).
- Other bands are acts (`Act`, `/acts`, "Bands" in the UI). A contact stands alone and is assigned to any number of venues, acts and festivals (`VenueContact`, `ActContact`, `FestivalContact`); deleting an owner keeps the contact. Contacts are managed on `/contacts`; venue and band pages assign or remove them with `ContactPicker` (ADR-0025). A gig of type `support` names its headliner (`Gig.headlinerId`, cleared for any other type); its selectable contacts are the venue's plus the headliner's (each once), and changing either unlinks only contacts no remaining owner of the gig has. Every line-up row picks an act (`SupportAct.actId`, required) and holds only its stage time and the shared-backline flag; deleting an act removes its rows, so an act's page lists the shared gigs in both directions (ADR-0023, ADR-0024). Act names are unique. A gig keeps one booker: contacts taken over from a second owner join without that role.
- Festivals (`Festival`, `/festivals`) are one entry per festival and year: name, first and last day, an optional site (venue), contacts through `FestivalContact`; the same name twice in a year is refused, and they show as "Name Year". A gig of type `festival` may name its festival (`Gig.festivalId`, cleared for other types) and then takes its contacts and, without a venue of its own, its site (ADR-0026).
- Venues, bands, festivals, tours and contacts are picked, never created from typed text: forms post ids, chosen with `VenuePicker`, `ActPicker`, `FestivalPicker`, `TourPicker` or `ContactPicker` (`EntityPicker` on the `Combobox` primitive). A missing one is created on purpose from the picker's last option, which saves it at once through `?/quickCreate` on `/venues`, `/acts`, `/festivals`, `/tours` or `/contacts`; services check that posted ids exist and never create the entity (ADR-0024).
- Addresses are picked, never typed: every address field is an `AddressPicker` that searches Photon through `GET /addresses` and posts only a picked suggestion with its coordinates. The input schemas refuse an address without coordinates (`addressNotPicked`), so an older one without them is picked again on its next save (ADR-0030).
- List sections (timetable, setlist, support acts, backline, presale links, sleeping spots) post as one JSON hidden field and are replaced wholesale by the service.
- Accommodation is a list of sleeping spots (`Lodging`) that every member may edit, viewers included; a member sleeps in at most one spot per gig. Any member joins, switches or leaves a spot with one click (a full spot refuses); only editors place other people, and the service refuses a viewer's form save that moves someone else (removing a spot another person sleeps in counts) or puts them into a full spot. Spots keep their ids across saves. "Not needed" is a flag on the gig that keeps the spots.
- Travel cost: per selected car with its own consumption and fuel type (diesel or petrol); people and both fuel prices fall back to the settings when a gig leaves them empty.
- Car seats (`CarPassenger`) work like sleeping spots: anyone on the gig (crew included) takes, switches or leaves a seat with one click and a full car refuses; only editors place others and may overfill. A person sits in at most one car per gig. Seats in a car the gig no longer uses are hidden, not deleted. The travel cost counts everyone coming (yes answers and the sound engineer) plus anyone seated, each once. Changing the sound engineer frees the former one's seat and sleeping spot.
- A weekly rehearsal series is a stored rule whose rows are filled 84 days ahead; a deleted date stays as a soft-deleted tombstone, and a row edited on its own is `detached` (ADR-0011).
- A single rehearsal may run over several days ("Mehrtägig"): `endDate` is its last day, `start` the time on the first day and `end` the time on the last. Members answer once for all of it; it stays upcoming and open until its last day and shows on each of its days in the calendar. Series rows are always one day.
- A member can switch on "auto-yes" per series: the series fill writes a real "yes" RSVP for them on each new row, and switching on answers their open upcoming dates; answers already given stay (ADR-0018).
- Booking: a request is a gig in status `requested` ("Angefragt"), before `pending` ("Angebot", the band decides) (ADR-0021). Its counterpart is a venue, another band (an `Act`, managed on `/acts`) or a festival, stored once as `Gig.requestTo` when the request is created (empty counts as venue) and never changed by later edits: a request to a band is a `support` gig with that act as `headlinerId`, the venue optional, titled `Support <band>` unless named; a request to a festival is one `festival` gig whose `date` is the first festival day and `openUntil` the last ("Tag offen"), counted on every festival day, moved with the festival and compared through `lastDay()` (ADR-0026); texts then name the band or festival, while stored names (`venueDeclined`, `venueAcceptedAt`, `venueToldAt`) stay. A contact belongs to a venue or an act (ADR-0023, ADR-0024). A gig is a request when `requestedAt` is set; it carries who asked, `followUpOn` and, once closed, a `requestOutcome` (`venueDeclined`, `noAnswer`, `withdrawn`). Requests show on `/booking` (`band` to read, `edit` to act, linked in the navigation for editors only; open options grouped by date) and, faded with their status, in the app calendar and the gig list; never in iCal, Discord, the next gig, tour routing, the checklist or for crew. "Nachgefasst" moves the follow-up 7 days on, capped at the gig date (cleared when nothing is left before it); a request unanswered for 4 weeks is stale, and one whose date passed unanswered stays on `/booking` in its own group until closed. For a festival with the day open, "sagt zu" asks for the offered days: the request takes the first, each further day becomes its own copy (ADR-0026). "Venue sagt zu" stamps `venueAcceptedAt` and makes it an offer (with an answer-by date and the Discord request post) or confirms it; only it confirms a request. That, and confirming an offer, offers to withdraw the other open options on the date (and, for a festival day, the festival's other open days), ticked by default only when the gig gets confirmed. A declined request reopens to `requested`, one the venue had accepted to `pending`. A due follow-up and a withdrawn request whose venue was not told (`venueToldAt`) are booking tasks on `/tasks`, linking to `/gigs/<id>#request`; they don't count toward the Aufgaben badge, the Booking badge counts due follow-ups.
- Tours group gigs, ordered by date. A gig without a tour is a round trip from home. On a tour each gig arrives from the previous stop (the first from home) and only the last stop adds the drive home (`returnKm`).
- Routes are calculated automatically, never by a button: after a save that can change a route (gig basics, travel, status and booking answers, new gigs and requests, deleting a gig, a venue's or the home address moving), `updateRoutes()` queues a background sweep (`refreshRoutes()`) that routes every active upcoming gig with a venue that lacks its leg or drive home; the action waits for it at most a few seconds. Saves clear stale routes first (`keepingRoutesCurrent`, `clearRoutesAround`). A failure never fails the save; its reason is stored in `Gig.routeError` and not retried until the route is cleared (ADR-0028). A venue keeps its drive from and to home (`fromHomeKm`, `toHomeKm`, …), stored when first needed or prepared in the background when it's created or moved, and cleared when it or the home address moves; tour legs between venues always ask OSRM (ADR-0029).
- The gig page shows each section as a read-only summary; "Edit" ("Bearbeiten") swaps in the form. Sections sit in four fixed groups (Ablauf, Ort & Leute, Technik & Versorgung, Geld & Reise; order in `src/lib/gig/sections.ts`). An optional section that is still empty keeps its slot as a dashed "noch nichts · Hinzufügen" line.
- Tasks live on `/tasks` and, per gig, in a slide-over opened from the header pill. A derived task links to `/gigs/<id>#<section>`, which opens that section's form.

## UI

- Clean, modern and minimal. Show only what is essential.
- Light and dark mode: follow `prefers-color-scheme`, with a manual toggle.
- The accent defaults to the myband brand purple (#933D83 ≈ `oklch(0.5 0.144 335)`, deep #5A1F52; neutrals carry a faint tint of the same hue). An admin can pick another brand color: the tokens keep their lightness and take hue and chroma from `--brand-hue` and `--brand-chroma-scale` (`src/lib/settings/brandColor.ts`); status, danger, success and warning stay fixed (ADR-0013). Colors are design tokens in `packages/ui/src/theme.css`; don't hard-code colors in components.
