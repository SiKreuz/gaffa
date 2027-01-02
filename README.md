# Gaffa

**Gaffa – holds every gig together.**

Self-hosted gig planning for the band: venue, contacts, timetable (with a fixed get-in), support acts, tech/backline, deal & tickets with a live estimate, a rough travel cost with automatic routing (also across tours of several gigs, split by diesel and petrol), hospitality and accommodation.

Login goes through [Pocket ID](https://pocket-id.org) (OpenID Connect with passkeys). Who may use Gaffa is decided in Pocket ID.

> [!WARNING]
> **Built entirely with AI.** I made the product decisions (what Gaffa does, how it should behave, which tools it uses), but the code itself was written by AI coding agents, and no human has reviewed it line by line. The tests, type checks and linting pass, and it works for our band, but that's all the assurance there is. Read the code before you trust it with anything important, and run it at your own risk.

## Quick start (Docker)

```sh
cp .env.example .env   # fill in ORIGIN and OIDC_*
docker compose up -d --build
```

The app runs on http://localhost:3000; the data lives in the `gaffa-data` volume (`/data/gaffa.db`). Migrations run automatically on startup; before an update, read [Upgrading](#upgrading).

The port is only reachable from the host itself (`127.0.0.1:3000`). On a server, put a reverse proxy with TLS in front of it (e.g. Caddy or Traefik) and forward it to `localhost:3000`.

Back up the volume regularly, for example nightly with `sqlite3 gaffa.db ".backup gaffa-backup.db"` (safe while the app is running) or continuously with [Litestream](https://litestream.io), together with the `attachments/`, `band-documents/`, `receipts/`, `invoices/` and `branding/` folders next to it.

Uploads are limited to 25 MB per file. A reverse proxy in front must accept request bodies of at least 26 MB (Caddy and Traefik do by default; nginx needs `client_max_body_size 26m`).

Gaffa sends its scripts and styles compressed, but not the pages themselves. Turn on compression in the reverse proxy for those (`encode` in Caddy, the `compress` middleware in Traefik, `gzip on` with `gzip_types application/json text/sveltekit-data` in nginx).

## Development

Requires [Bun](https://bun.sh) 1.5.

```sh
bun install
bunx vp run dev      # migrations + dev server
bunx vp run test     # unit tests
bunx vp run check    # format, lint, types
```

`bun install` also sets up git hooks: switching branches or pulling reinstalls changed dependencies, and a push first runs the check and the unit tests. Skip them once with `git push --no-verify`.

Local development needs a Pocket ID for login too (see below). Create a separate OIDC client there with the callback URL `http://localhost:5173/auth/callback`, then `cp .env.example .env` and fill it in.

## Login with Pocket ID

Pocket ID is not part of this repo and runs separately, e.g. next to the reverse proxy (with HTTPS, otherwise passkeys don't work).

1. In Pocket ID, create a group `band` and add the band members.
2. Create an OIDC client for Gaffa with the callback URL `https://<your-domain>/auth/callback` and restrict it to `band` under "Allowed User Groups".
3. Leave self-registration in Pocket ID turned off. Invite new members as an admin: create the user and send them the one-time login link so they can register a passkey.
4. Set `ORIGIN`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` and `ADMIN_SUBJECT`. `ADMIN_SUBJECT` is the ID of your user in Pocket ID (shown in Pocket ID in the address of the user page, `/settings/admin/users/<id>`).
5. Remove basic auth from the reverse proxy; it breaks the login redirect.

Steps 2 and 3 are mandatory: every Pocket ID account allowed to use the Gaffa client logs in with read access and sees all gigs, fees and contacts.

A login lasts 30 days and is not extended. Someone who is disabled or deleted in Pocket ID therefore loses access to Gaffa at most 30 days after their last login. To make it take effect immediately, also remove the member in Gaffa.

## Roles

Every member is a **member** (viewer) and may hold any combination of the roles below on top.

| Role      | May                                                                                                                                                             |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Member    | see everything; answer for themselves, pick a seat and sleeping spot, submit own receipts                                                                       |
| Logistics | cars, a gig's or tour's travel, place anyone in a car or sleeping spot, fuel prices                                                                             |
| Booking   | everything about gigs, requests, tours, venues, bands, festivals, contacts and rehearsals; answer for other members on gigs; band documents; includes logistics |
| Finance   | enter and change anyone's entries, settle gigs and tours, pay out                                                                                               |
| Admin     | everything, plus users and all other settings                                                                                                                   |
| Crew      | the sound engineers: the gigs they mix, with their money but no one else's shares or receipts, and open offers to answer (not combined with the others)         |

New members start as plain members after their first login. The Pocket ID user from `ADMIN_SUBJECT` gets admin added on login; the email address plays no part in that. Under "Users", admins tick roles and remove members. Removing a member ends their running sessions immediately, hides them from the gigs and locks them out, even if they log in again through Pocket ID. Removed members stay in the list and can be restored there. Invitations still happen in Pocket ID.

## Use Gaffa in Claude

Gaffa has an MCP server at `<ORIGIN>/mcp`, so Claude can read and enter data for you, for example years of past gigs from an old spreadsheet. Claude acts as you, with your roles: it reads, creates, changes and deletes, and asks you before each delete. From Claude Code it can also upload receipts, gig files and band documents. Crew can't connect. Each person sees and disconnects their connected apps under "Mehr" → "Claude & verbundene Apps" (`/connections`).

Connecting runs through OAuth: add the server address in Claude, sign in to Gaffa when asked and click "Erlauben".

- **claude.ai, Claude Desktop and mobile**: in the connector settings choose "Add custom connector" and paste `<ORIGIN>/mcp`. For the import guidance, zip the folder `plugins/gaffa/skills/gaffa-import` (the folder itself, not just its contents) and upload it in the skill settings. Claude reaches the connector from Anthropic's servers (`160.79.104.0/21`), so the instance must be reachable over HTTPS. If nobody uses Claude Code, which connects from each member's own computer, you may restrict `/mcp`, `/oauth/register`, `/oauth/token` and `/oauth/revoke` to that range in your reverse proxy. Leave `/oauth/authorize` open: members allow the connection there in their browser.
- **Claude Code**: install the plugin, which brings the connection and the `gaffa-import` skill, and set `GAFFA_URL` to your `ORIGIN`:

  ```sh
  export GAFFA_URL=https://gigs.example.org
  claude plugin marketplace add SiKreuz/gaffa
  claude plugin install gaffa@gaffa
  ```

  Then sign in from `/mcp` in Claude Code. Inside a clone of this repo the marketplace is already registered (`.claude/settings.json`), so Claude Code offers the plugin after you trust the folder. Without the plugin: `claude mcp add --transport http gaffa https://gigs.example.org/mcp`.

The tools cover venues, bands, contacts, festivals, tours, songs, gigs (basics, deal, line-up, timetable, setlist, tech, travel, accommodation, checklist), who played, ledger entries and file uploads. Settling, the treasurer's checks, members' invoices and status changes stay in the app. Each connection may make 120 calls a minute. Registering apps and fetching tokens are limited per client address; behind a reverse proxy set `ADDRESS_HEADER=X-Forwarded-For` (and `XFF_DEPTH` to the number of proxies that add an address to it) so the limit counts each client, not the proxy. nginx only sends that header with `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`.

## Environment variables

| Variable             | Default                               | Purpose                                                                                                                                 |
| -------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `DATA_DIR`           | `data`                                | Folder for the SQLite database and uploaded files                                                                                       |
| `PORT`               | `3000`                                | Server port                                                                                                                             |
| `ORIGIN`             | `http://localhost:5173`               | Public URL of the app (base of the OIDC callback URL)                                                                                   |
| `OIDC_ISSUER`        | –                                     | URL of the Pocket ID                                                                                                                    |
| `OIDC_CLIENT_ID`     | –                                     | Client ID of the Gaffa client in Pocket ID                                                                                              |
| `OIDC_CLIENT_SECRET` | –                                     | Its client secret                                                                                                                       |
| `ADMIN_SUBJECT`      | –                                     | Pocket ID user ID that becomes admin on login                                                                                           |
| `GEOCODER_URL`       | `https://nominatim.openstreetmap.org` | Geocoding (Nominatim) for route calculation: the base address, without `/search`                                                        |
| `ROUTER_URL`         | `https://router.project-osrm.org`     | Routing (OSRM) for distance and driving time: the base address, without `/route/v1/driving`                                             |
| `GEOAPIFY_API_KEY`   | –                                     | Geoapify API key for the address suggestions; without it no address can be entered                                                      |
| `ADDRESS_HEADER`     | –                                     | Header with the client's address behind a reverse proxy, e.g. `X-Forwarded-For`; the proxy must send it, otherwise Claude can't connect |
| `XFF_DEPTH`          | `1`                                   | Which address in `X-Forwarded-For` is the client's, counted from the right: the number of proxies that add one                          |

With Docker, `DATA_DIR` and `PORT` are fixed at `/data` and `3000`; to use another port, change the left side of `ports` in `docker-compose.yml`.

The public Nominatim and OSRM servers are meant for occasional, fair-use queries; point the variables at your own instances for heavier use. Address suggestions come from Geoapify: create a free account (3,000 lookups a day), restrict its API key to your server's IP in Geoapify's dashboard and set `GEOAPIFY_API_KEY`. The key stays on the server, and the suggestions credit Geoapify and OpenStreetMap. Addresses are picked from these suggestions, which come with coordinates, so venues, the home address and sleeping spots store them right away; Nominatim only geocodes older addresses saved without them.

## Backup

The database is one file: `gaffa.db` in `DATA_DIR` (in WAL mode plus `-wal`/`-shm`). To back it up while the app runs, use `sqlite3 gaffa.db ".backup backup.db"`; never copy `gaffa.db` alone, because recent changes may still be in `gaffa.db-wal`, also after the app has stopped. Uploaded files live in `DATA_DIR/attachments/`, `DATA_DIR/band-documents/`, `DATA_DIR/receipts/`, `DATA_DIR/invoices/` and `DATA_DIR/branding/` (logo and app icon) and need to be copied as well; a file without its row is harmless, a row without its file answers 404.

With Docker, this saves everything, uploads included:

```sh
docker compose down
docker compose run --rm -T gaffa tar -cz -C /data . > gaffa-backup.tar.gz
```

The archive holds the whole database and every uploaded file, receipts and invoices included, so move it out of the repository folder to a safe place.

To restore it, remove the leftover `-wal` and `-shm` files first; next to an older `gaffa.db` they corrupt it:

```sh
docker compose down
docker compose run --rm -T gaffa sh -c 'rm -f /data/gaffa.db-wal /data/gaffa.db-shm && tar -xz -C /data' < gaffa-backup.tar.gz
```

## Upgrading

Read the [release notes](https://github.com/SiKreuz/gaffa/releases) and make a [backup](#backup) before you update. A new major version (`3.0.0`) needs a manual step, which its notes describe; minor and patch versions don't. Then run `docker compose up -d --build` on the new version.

## License

Copyright (C) 2026 Simon Kreuzer

Gaffa is licensed under the [GNU Affero General Public License v3.0 or later](LICENSE) (ADR-0019). If you run a modified version for other people over a network, you have to offer them its source code.
