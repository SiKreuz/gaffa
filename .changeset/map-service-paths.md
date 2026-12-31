---
"gaffa": patch
---

**Hosting:** the addresses of the map services may contain a path

With `GEOCODER_URL` or `ROUTER_URL` set to an address like `https://maps.example/nominatim`, the path was dropped and the route calculation asked the wrong address. The settings take the base address, without `/search` or `/route/v1/driving` at the end.
