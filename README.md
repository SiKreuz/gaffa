# GigOrga

Selbst gehostete Gig-Planung für die Band: Venue, Kontakte, Zeitplan (mit verbindlichem Get-in), Support Acts, Technik/Backline, Deal & Tickets mit Live-Kalkulation, Fahrtkosten-Überschlag mit automatischer Route (auch über Touren mit mehreren Gigs, getrennt nach Diesel und Benzin), Hospitality und Übernachtung.

Die Anmeldung läuft über [Pocket ID](https://pocket-id.org) (OpenID Connect mit Passkeys). Wer GigOrga nutzen darf, legst du in Pocket ID fest.

## Schnellstart (Docker)

```sh
cp .env.example .env   # ORIGIN und OIDC_* eintragen
docker compose up -d --build
```

Die App läuft auf http://localhost:3000, die Daten liegen im Volume `gigorga-data` (`/data/gigorga.db`). Migrationen laufen beim Start automatisch.

Der Port ist nur auf dem Host selbst erreichbar (`127.0.0.1:3000`). Auf einem Server stellst du einen Reverse Proxy mit TLS davor (z. B. Caddy oder Traefik) und leitest ihn auf `localhost:3000` weiter.

Sichere das Volume regelmäßig, etwa nächtlich mit `sqlite3 gigorga.db ".backup gigorga-backup.db"` (auch im laufenden Betrieb sicher) oder fortlaufend mit [Litestream](https://litestream.io).

## Entwicklung

Voraussetzung: [Bun](https://bun.sh) 1.4.

```sh
bun install
bunx vp run dev      # Migrationen + Dev-Server
bunx vp run test     # Unit-Tests
bunx vp run check    # Format, Lint, Typen
```

Für die Anmeldung braucht auch die lokale Entwicklung einen Pocket ID (siehe unten). Dort einen eigenen OIDC-Client mit der Callback-URL `http://localhost:5173/auth/callback` anlegen und `cp .env.example .env` ausfüllen.

## Anmeldung mit Pocket ID

Pocket ID ist nicht Teil dieses Repos und läuft separat, z. B. neben dem Reverse Proxy (mit HTTPS, sonst funktionieren Passkeys nicht).

1. In Pocket ID eine Gruppe `myband` anlegen und die Bandmitglieder hinzufügen.
2. Einen OIDC-Client für GigOrga mit der Callback-URL `https://<deine-domain>/auth/callback` anlegen und unter „Allowed User Groups“ auf `myband` beschränken.
3. Die Selbstregistrierung in Pocket ID ausgeschaltet lassen. Neue Mitglieder lädst du als Admin ein: Benutzer anlegen und den Einmal-Login-Link schicken, damit sie einen Passkey registrieren.
4. `ORIGIN`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` und `ADMIN_SUBJECT` setzen. `ADMIN_SUBJECT` ist die ID deines Benutzers in Pocket ID (steht in Pocket ID in der Adresse der Benutzerseite, `/settings/admin/users/<id>`).
5. Die Basic Auth am Reverse Proxy entfernen; sie stört den Login-Redirect.

Schritte 2 und 3 sind Pflicht: Jedes Pocket-ID-Konto, das den GigOrga-Client nutzen darf, meldet sich mit Leserechten an und sieht alle Gigs, Gagen und Kontakte.

Eine Anmeldung gilt 30 Tage und verlängert sich nicht. Wer in Pocket ID gesperrt oder gelöscht wird, verliert den Zugang zu GigOrga also spätestens 30 Tage nach der letzten Anmeldung. Damit es sofort wirkt, das Mitglied zusätzlich in GigOrga entfernen.

## Rollen

| Rolle      | Darf                                      |
| ---------- | ----------------------------------------- |
| Admin      | alles, plus Benutzer verwalten            |
| Bearbeiten | Gigs, Touren, Venues, Kontakte bearbeiten |
| Nur lesen  | alles ansehen, nichts ändern              |

Neue Mitglieder starten nach ihrer ersten Anmeldung mit „Nur lesen“. Der Pocket-ID-Benutzer aus `ADMIN_SUBJECT` wird bei der Anmeldung Admin; die E-Mail-Adresse spielt dafür keine Rolle. Unter „Benutzer“ ändern Admins die Rollen und entfernen Mitglieder. Entfernen beendet die laufenden Anmeldungen sofort, blendet das Mitglied aus den Gigs aus und sperrt es aus, auch wenn es sich wieder über Pocket ID anmeldet. Entfernte Mitglieder bleiben in der Liste und lassen sich dort wiederherstellen. Eingeladen wird weiterhin in Pocket ID.

## Umgebungsvariablen

| Variable             | Standard                              | Zweck                                                   |
| -------------------- | ------------------------------------- | ------------------------------------------------------- |
| `DATA_DIR`           | `data`                                | Ordner für die SQLite-Datenbank                         |
| `PORT`               | `3000`                                | Port des Servers                                        |
| `ORIGIN`             | `http://localhost:5173`               | Öffentliche URL der App (Basis der OIDC-Callback-URL)   |
| `OIDC_ISSUER`        | –                                     | URL des Pocket ID                                       |
| `OIDC_CLIENT_ID`     | –                                     | Client-ID des GigOrga-Clients in Pocket ID              |
| `OIDC_CLIENT_SECRET` | –                                     | Client-Secret dazu                                      |
| `ADMIN_SUBJECT`      | –                                     | Pocket-ID-Benutzer-ID, die bei der Anmeldung Admin wird |
| `GEOCODER_URL`       | `https://nominatim.openstreetmap.org` | Geocoding für die Routenberechnung                      |
| `ROUTER_URL`         | `https://router.project-osrm.org`     | Routing (OSRM) für Entfernung und Fahrzeit              |

Die öffentlichen Nominatim- und OSRM-Server sind für gelegentliche Abfragen gedacht. Koordinaten werden pro Venue und für die Startadresse zwischengespeichert.

## Backup

Die komplette Datenbank ist eine Datei: `gigorga.db` im `DATA_DIR` (im WAL-Modus zusätzlich `-wal`/`-shm`). Zum Sichern den Container stoppen oder `sqlite3 gigorga.db ".backup backup.db"` verwenden.
