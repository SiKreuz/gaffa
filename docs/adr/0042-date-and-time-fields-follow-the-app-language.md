---
status: accepted
date: 2026-12-04
supersedes:
superseded-by:
paths:
  [
    "packages/ui/src/DateInput.svelte",
    "packages/ui/src/DateInputCalendar.svelte",
    "packages/ui/src/TimeInput.svelte",
    "packages/ui/src/ControlLocale.svelte",
    "packages/ui/src/controlLocale.ts",
    "packages/ui/src/dateInput.ts",
    "packages/ui/src/timeInput.ts",
    "packages/ui/src/calendar.ts",
    "packages/ui/src/textEntry.ts",
    "packages/ui/src/textEntry.svelte.ts",
    "src/lib/i18n/components/ControlLocaleProvider.svelte",
    "src/lib/i18n/components/ControlLocaleProvider.content.ts",
  ]
---

# Date and time fields follow the app language

## Context

Native `<input type="date">` and `type="time"` are formatted by the browser, not the page. Chrome and Firefox-based browsers (Zen) use the browser's language list and ignore both `<html lang>` and the macOS region, so a member with an English (US) Mac sees `12 / 04 / 2026` and AM/PM times while Gaffa speaks German. A page can't read the OS region formats; it only sees the language list.

## Options

- **Native inputs, fixed in each browser**: no code, but depends on every member's OS and browser setup, and Chrome has no setting short of switching its UI language.
- **Segmented spinbuttons per part** (like the native field): faithful, but a lot of keyboard and screen reader work per part.
- **A text field with lenient parsing plus a calendar popover**: formatted by the app language, typed freely, one ISO value posted; on phones it would replace the system wheel with our calendar and a keypad.
- **That text field on desktops, with the system picker laid over it on touch screens**: our format everywhere, the familiar wheel on phones.
- **A date picker library**: a dependency for two small controls, styled outside our tokens.

## Decision

`@gaffa/ui` has `DateInput` and `TimeInput`. Both are text fields that show the app language's format (`TT.MM.JJJJ` in German, `MM/DD/YYYY` in English; times always 24 h), read what is typed leniently (`4.12.`, `041226`, `1930`, an ISO date) and post the ISO value (`YYYY-MM-DD`, `HH:MM`) from a hidden input, so schemas and services stay unchanged. They behave like native fields towards the form: a bubbling `change` when a value settles, reset to the first value, nothing posted when disabled. `DateInput` opens a calendar in a native popover, with the same polyfill and centered no-anchor fallback as the other panels (ADR-0038). On touch screens (`pointer: coarse`) an invisible native `type="date"` or `type="time"` input lies over the field, so a tap opens the system picker while the field keeps the app's format. Unreadable or out-of-range input blocks the submit through `setCustomValidity` and describes the field. The locale tag and the controls' texts reach the primitives through `ControlLocale` (context), which the app's `LocaleProvider` sets once from the dictionaries; call sites never use a native date or time input themselves.

## Consequences

- Good: every member sees the same format, in every browser.
- Good: call sites keep `name`, `value`, `bind:value` and `required`, and `DateInput` keeps `min` and `max`.
- Good: phones keep the system date and time wheels.
- Bad: on a touch screen the field can't be typed into; the system picker is the only way in.
- Bad: the messages for unreadable and out-of-range dates are ours (from the dictionary); `required` stays the browser's.
- Bad: which regions start the week on Sunday is a list kept by hand (`calendar.ts`), since `Intl.Locale#getWeekInfo` is above the browser floor.
