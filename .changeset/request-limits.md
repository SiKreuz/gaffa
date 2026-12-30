---
"gaffa": patch
---

**Hosting:** oversized requests to the sign-in endpoints for apps are cut off at 64 KB

Before, the server read up to 26 MB of them before refusing.
