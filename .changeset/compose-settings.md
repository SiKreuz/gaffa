---
"gaffa": patch
---

**Hosting:** the map service and reverse proxy settings work with the shipped compose file

`GEOCODER_URL`, `ROUTER_URL`, `ADDRESS_HEADER` and `XFF_DEPTH` never reached the container when set in `.env`: addresses still went to the public map services, and behind a proxy all clients shared one rate limit. Left empty, they use their default. Values already in `.env` take effect with this version.
