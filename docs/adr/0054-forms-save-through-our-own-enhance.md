---
date: 2027-01-02
supersedes:
superseded-by:
paths:
  [
    "src/lib/enhance.ts",
    "src/lib/components/SaveFailed.svelte",
    "src/lib/components/NotSavedNotice.svelte",
  ]
---

# Forms save through our own enhance

## Context

SvelteKit's `enhance` sends every submit, also while the same form is still saving, so Enter pressed twice stored an entry twice. When a save ends in an error, no connection included, its `update()` replaces the page with the error page and everything typed is gone. Each form would have to guard against both, and there are about 60.

## Options

- **Handle it in each form**: no new concept, but a new form gets it wrong by default.
- **A unique key per form, checked on the server**: also catches a save whose answer got lost, but needs a table and a check in every action.
- **Wrap `enhance` once**: every form gets the safe behaviour by importing it from another place.

## Decision

We choose the last option. `enhance` from `#lib/enhance.js` ignores a submit while the same form is saving, and after an `error` result it keeps the page and reports the failure: to the form, or in an app-wide notice when the form has no place for it or was closed meanwhile. A control whose next submit is a new choice (an answer, a tick, a switch) passes `repeat`, since dropping that submit would leave it showing something that wasn't stored.

## Consequences

- Good: saving once and keeping the input are the default.
- Good: a form's own callback still runs after a failure, so pending states clear and optimistic values revert.
- Bad: a save that was stored but whose answer got lost is reported as not saved, and trying again stores it twice.
- Bad: an expired session still redirects to the login, and the input is lost.
