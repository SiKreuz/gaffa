---
"gaffa": patch
---

**Claude & apps:** several calls packed into one request are refused

Before, such a request counted as one call, so the limit of 120 calls a minute could be exceeded.
