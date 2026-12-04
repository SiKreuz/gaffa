<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn, waitFor } from "storybook/test";

  import type { ControlLabels } from "./controlLocale.js";
  import ControlLocale from "./ControlLocale.svelte";
  import DateInput from "./DateInput.svelte";
  import Field from "./Field.svelte";
  import { overflowing } from "./overflow.js";

  const { Story } = defineMeta({ title: "UI/DateInput" });

  const dateLabel = faker.lorem.words(2);
  const fieldLabel = faker.lorem.words(3);
  const invalidDate = faker.lorem.sentence();
  const resetLabel = faker.lorem.words(5);
  const labels: ControlLabels = {
    datePlaceholder: "TT.MM.JJJJ",
    timePlaceholder: "hh:mm",
    openCalendar: faker.lorem.words(2),
    previousMonth: faker.lorem.words(3),
    nextMonth: faker.lorem.words(4),
    invalidDate,
    invalidTime: faker.lorem.sentence(),
    notBefore: (date) => `≥ ${date}`,
    notAfter: (date) => `≤ ${date}`,
  };
  const english: ControlLabels = { ...labels, datePlaceholder: "MM/DD/YYYY" };

  function posted(canvasElement: HTMLElement): FormDataEntryValue | null {
    const form = canvasElement.querySelector("form");
    return form === null ? null : new FormData(form).get("date");
  }
</script>

<Story
  name="German"
  play={async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await expect(input).toHaveValue("04.12.2026");
    await expect(input).toHaveAttribute("placeholder", "TT.MM.JJJJ");
    await expect(posted(canvasElement)).toBe("2026-12-04");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-12-04" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="English"
  play={async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await expect(input).toHaveValue("12/04/2026");
    await expect(input).toHaveAttribute("placeholder", "MM/DD/YYYY");
  }}
>
  {#snippet template()}
    <ControlLocale tag="en-US" labels={english}>
      <DateInput value="2026-12-04" aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Typed"
  args={{ onchange: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.type(input, "4.12.26");
    await userEvent.tab();
    await expect(input).toHaveValue("04.12.2026");
    await expect(posted(canvasElement)).toBe("2026-12-04");
    await expect(args.onchange).toHaveBeenCalledOnce();
    await expect(args.onchange).toHaveBeenCalledWith("2026-12-04");
    await expect(input).not.toHaveAttribute("aria-invalid");
  }}
>
  {#snippet template(args)}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" aria-label={dateLabel} onchange={args.onchange} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="TypedInFull"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.type(input, "24.12.2026");
    await expect(posted(canvasElement)).toBe("2026-12-24");
    await expect(input).toHaveFocus();
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Invalid"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.clear(input);
    await userEvent.type(input, "31.02.2026");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveValue("31.02.2026");
    await expect(input).toHaveProperty("validationMessage", invalidDate);
    await expect(posted(canvasElement)).toBe("2026-12-04");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-12-04" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Calendar"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    const calendar = await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Freitag, 4. Dezember 2026" })).toHaveFocus(),
    );
    await expect(canvas.getByRole("button", { name: "Freitag, 4. Dezember 2026" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Freitag, 11. Dezember 2026" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: labels.nextMonth }));
    await expect(canvas.getByRole("dialog", { name: "Januar 2027" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Freitag, 15. Januar 2027" }));
    await expect(calendar).not.toBeVisible();
    await expect(canvas.getByRole("textbox", { name: dateLabel })).toHaveValue("15.01.2027");
    await expect(posted(canvasElement)).toBe("2027-01-15");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-12-04" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="KeyboardPick"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Freitag, 4. Dezember 2026" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(canvas.getByRole("textbox", { name: dateLabel })).toHaveFocus();
    await expect(posted(canvasElement)).toBe("2026-12-05");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-12-04" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Bounds"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await expect(canvas.getByRole("button", { name: "Mittwoch, 2. Dezember 2026" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Freitag, 4. Dezember 2026" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Montag, 14. Dezember 2026" })).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, "1.12.2026");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveProperty("validationMessage", "≥ 03.12.2026");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <DateInput value="2026-12-04" min="2026-12-03" max="2026-12-13" aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="EnglishWeeks"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    const calendar = await canvas.findByRole("dialog", { name: "December 2026" });
    const weekdays = calendar.querySelectorAll("th");
    await expect(weekdays[0]).toHaveAttribute("abbr", "Sunday");
    await expect(canvas.getByRole("button", { name: "Friday, December 4, 2026" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
>
  {#snippet template()}
    <ControlLocale tag="en-US" labels={english}>
      <DateInput value="2026-12-04" aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="InAField"
  play={async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: fieldLabel });
    await expect(input).toBeRequired();
    await expect(input).toHaveValue("");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <Field label={fieldLabel}><DateInput name="date" required /></Field>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="OnAPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await expect(getComputedStyle(input).fontSize).toBe("16px");
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <DateInput value="2026-12-04" aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="FixingOneDigit"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.type(input, "8", { initialSelectionStart: 1, initialSelectionEnd: 2 });
    await expect(input).toHaveValue("18.11.2026");
    await expect(posted(canvasElement)).toBe("2026-11-18");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-11-15" aria-label={dateLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="ErrorClearsWhileTyping"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.type(input, "abc");
    await userEvent.tab();
    await expect(input).toHaveAccessibleDescription(invalidDate);
    await userEvent.clear(input);
    await userEvent.type(input, "24.12.2026");
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(input).toHaveProperty("validationMessage", "");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <DateInput aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="TellsItsFormAboutChanges"
  args={{ onformchange: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: dateLabel }), "4.12.");
    await userEvent.tab();
    await expect(args.onformchange).toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <ControlLocale tag="de-DE" {labels}>
      <form onchange={args.onformchange}>
        <DateInput name="date" aria-label={dateLabel} />
      </form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="ResetWithItsForm"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: dateLabel });
    await userEvent.clear(input);
    await userEvent.type(input, "24.12.2026");
    await userEvent.click(canvas.getByRole("button", { name: resetLabel }));
    await waitFor(() => expect(input).toHaveValue("04.12.2026"));
    await expect(posted(canvasElement)).toBe("2026-12-04");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form>
        <DateInput name="date" value="2026-12-04" aria-label={dateLabel} />
        <button type="reset">{resetLabel}</button>
      </form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="EscapeClosesTheCalendar"
  args={{ onformkey: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    const calendar = await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Freitag, 4. Dezember 2026" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await expect(calendar).not.toBeVisible();
    await expect(canvas.getByRole("textbox", { name: dateLabel })).toHaveFocus();
    await expect(args.onformkey).toHaveBeenCalledWith(true);
  }}
>
  {#snippet template(args)}
    <ControlLocale tag="de-DE" {labels}>
      <form
        {@attach (form) => {
          form.addEventListener("keydown", (event) => args.onformkey(event.defaultPrevented));
        }}
      >
        <DateInput name="date" value="2026-12-04" aria-label={dateLabel} />
      </form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="MonthsStopAtTheBounds"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: labels.openCalendar }));
    await canvas.findByRole("dialog", { name: "Dezember 2026" });
    await expect(canvas.getByRole("button", { name: labels.previousMonth })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: labels.nextMonth })).toBeEnabled();
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <DateInput value="2026-12-04" min="2026-12-01" aria-label={dateLabel} />
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Disabled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: dateLabel })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: labels.openCalendar })).toBeDisabled();
    await expect(posted(canvasElement)).toBeNull();
    await expect(canvasElement.querySelector('input[type="date"]')).toBeNull();
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><DateInput name="date" value="2026-12-04" aria-label={dateLabel} disabled /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="SystemPickerValue"
  args={{ onchange: fn(), onformchange: fn() }}
  play={async ({ args, canvas, canvasElement }) => {
    const system = canvasElement.querySelector('input[type="date"]');
    if (!(system instanceof HTMLInputElement)) {
      throw new TypeError("No system picker");
    }
    await expect(system).toHaveValue("2026-12-04");
    await expect(system).toHaveAttribute("min", "2026-12-01");
    await expect(system).toHaveAttribute("aria-hidden", "true");
    await expect(system).toHaveAttribute("tabindex", "-1");
    await expect(system).not.toBeVisible();
    system.value = "2026-12-24";
    system.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(canvas.getByRole("textbox", { name: dateLabel })).toHaveValue("24.12.2026");
    await expect(posted(canvasElement)).toBe("2026-12-24");
    await expect(args.onchange).toHaveBeenCalledWith("2026-12-24");
    await expect(args.onformchange).toHaveBeenCalled();
  }}
>
  {#snippet template(args)}
    <ControlLocale tag="de-DE" {labels}>
      <form onchange={args.onformchange}>
        <DateInput
          name="date"
          value="2026-12-04"
          min="2026-12-01"
          aria-label={dateLabel}
          onchange={args.onchange}
        />
      </form>
    </ControlLocale>
  {/snippet}
</Story>
