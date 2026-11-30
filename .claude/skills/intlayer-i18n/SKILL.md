---
name: intlayer-i18n
description: "Use when adding, changing or removing visible text, editing a *.content.ts dictionary, translating a component, a server message or a formatted date or number, or deleting a component whose dictionary must go too. Covers where dictionaries live, naming, reusing strings, server-side messages, formatting per locale and stories in both languages."
paths:
  - "src/**/*.content.ts"
  - "src/lib/i18n/**"
  - "src/lib/server/forms.ts"
---

# Intlayer i18n

The UI speaks German (default) and English. Every visible string lives in a `*.content.ts` dictionary with both `de` and `en`; nothing user-facing is hard-coded in a `.svelte` or `.ts` file. Stack: `intlayer` + `svelte-intlayer` + `vite-intlayer` (v9), configured in `intlayer.config.ts` (`strictMode: "strict"`, so a missing locale fails the type check).

## How the locale flows

- `hooks.server.ts` resolves the locale per request with `resolveLocale()` (`src/lib/i18n/locale.ts`): the `locale` cookie, then `User.locale`, then `Accept-Language` (English only when the first language is English), else German. It sets `locals.locale` and `<html lang>`.
- The root layout wraps everything in `LocaleProvider` (`setupIntlayer`, context-based). Never use svelte-intlayer's module-level `intlayerStore` or `useLocale()`: on the server, module state leaks between requests.
- `LanguageToggle` posts to `/locale`, which sets the cookie and `User.locale`. `/locale` needs no permission (`requiredAction`).

## Where dictionaries live

| Location                                       | Use for                                                               |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| `src/lib/common.content.ts` (`common`)         | Words many components share: save, cancel, edit, add, remove, delete  |
| `src/lib/enums.content.ts` (`enums`)           | Labels for every enum, one map per enum, typed `satisfies Record<…>`  |
| `src/lib/messages.content.ts` (`messages`)     | Server messages: validation, errors, not found                        |
| `src/lib/navigation.content.ts` (`navigation`) | Navigation labels shared by Sidebar and TabBar                        |
| `src/lib/<domain>/<domain>.content.ts`         | Strings several components of one domain share                        |
| `<Component>.content.ts` next to the component | Everything the component renders                                      |
| `src/routes/**/<page>.content.ts`              | Route-scoped strings (`page.content.ts` with key `GigPage` and so on) |

- `key` is globally unique: PascalCase component name for component dictionaries, lowercase for shared ones. A duplicate key silently overrides the first.
- `export default { key, content } satisfies Dictionary`, never `as`.
- A component calls only its own dictionary. Shared strings are wired through it: `cancel: commonContent.content.cancel`, `status: enumsContent.content.gigStatus`. Strings flow top-down: common → domain → component, never sideways between components.
- Counted strings use `plural()`. Placeholders use `insert(t({ de: "{{title}} bearbeiten", en: "Edit {{title}}" }))` and are called as `$content.editTitle({ title })`.

## In components

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  import { useFormat } from "#lib/i18n/context.js";

  const content = useIntlayer("GigCard");
  const format = useFormat();
</script>

<h2>{$content.title}</h2>
<button aria-label={$content.remove}>…</button>
<StatusChip status={gig.status} />
<span>{$content.status[gig.status]}</span>
<time>{format.date(gig.date)}</time>
```

- `$content.x` is a node: a function carrying `.value`. It renders as text and works in plain attributes (`aria-label`, `title`, `placeholder`) and in our own string props and attributes (`Field`, `IconButton`'s `label`, any attribute on a `@gaffa/ui` primitive, `ConfirmButton`, `Section`). Pass `$content.x.value` where a consumer needs a real string: Lucide icons, values handed to an insertion (`$content.y({ name: $content.x.value })`), and code that computes with the text.
- Enum labels: `$content.<enum>[value]` through the component's own dictionary. Enum keys are tuples in `src/lib/enums.ts` (`gigStatuses`, `oneOf(gigStatuses)`).
- Dates, money and numbers: `useFormat()` (`date`, `longDate`, `month`, `money`, `number`, `duration`, `relativeDay`). `useLocale().current` when a component needs the locale itself. Server code calls `formatter(locale)` from `#lib/format.js`.
- Language names in `LanguageToggle` are autonyms and stay untranslated.

## On the server

- Schemas and services return English message ids, never text. `required("nameRequired")`, `validationMessage("invalidNumber")` (`#lib/forms.js`), `"notAllowed"` from a status change.
- Routes translate at the boundary with `#lib/server/forms.js`: `invalid(result, section)` translates field errors, `failure(message("statusNotAllowed"), "status")` a form-wide one, `notFound("gig")` answers a 404, `postedId()` a 400 and `routeId()` a 404. Each defaults to the request's locale.
- New message: add it to `messages.content.ts` under `validation`, `errors` or `notFound`; the id types follow.

## Stories and tests

- Stories render German by default; `globals={{ locale: "en" }}` renders a story in English. The toolbar switches the locale by hand.
- Query by the dictionary instead of copying text: `const de = getIntlayer("GigCard", "de")` in `<script module>`, then `canvas.getByRole("button", { name: de.save })`.
- Every translated component gets at least one English story.
- Unit tests of schemas assert message ids. Formatting tests call `formatter(locale)` for both locales.

## Removing strings

Delete a key once its last use is gone, and the dictionary once it is empty. `src/lib/i18n/sources.test.ts` fails on any unused dictionary or key (via `audit.ts`) and on literal text in a `.svelte` file (text nodes and `aria-label`/`title`/`placeholder`/`alt`; brand names and units are allowed). Mark a key read only through computed access the audit can't see with `/** @intlayer-keep */` on its own line.

## Checklist

- [ ] No hard-coded visible text; every `t()` has `de` and `en`.
- [ ] Component reads only its own dictionary; shared strings wired through it.
- [ ] Server code returns ids and translates in the route.
- [ ] Dates and numbers through `useFormat()` / `formatter(locale)`.
- [ ] A story in English.
