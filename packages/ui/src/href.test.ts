import { describe, expect, test } from "vitest";

import { isSafeHref } from "./href";

// oxlint-disable-next-line no-script-url -- the scheme under test
const scriptUrl = "javascript:alert(1)";

describe("isSafeHref", () => {
  test.for([
    "https://venue.example.org",
    "http://venue.example.org/path?q=1",
    "mailto:booking@example.org",
    "tel:+49301234567",
    "/gigs/123",
    "/?view=calendar",
    "#setlist",
  ])("allows %s", (href) => {
    expect(isSafeHref(href)).toBe(true);
  });

  test.for([
    scriptUrl,
    ` ${scriptUrl}`,
    "java\tscript:alert(1)",
    scriptUrl.toUpperCase(),
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "ftp://files.example.org",
  ])("rejects %s", (href) => {
    expect(isSafeHref(href)).toBe(false);
  });
});
