<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import type { ControlLabels } from "./controlLocale.js";
  import ControlLocale from "./ControlLocale.svelte";
  import Field from "./Field.svelte";
  import TimeInput from "./TimeInput.svelte";

  const { Story } = defineMeta({ title: "UI/TimeInput" });

  const timeLabel = faker.lorem.words(2);
  const fieldLabel = faker.lorem.words(3);
  const invalidTime = faker.lorem.sentence();
  const labels: ControlLabels = {
    datePlaceholder: "TT.MM.JJJJ",
    timePlaceholder: "hh:mm",
    openCalendar: faker.lorem.words(2),
    previousMonth: faker.lorem.words(3),
    nextMonth: faker.lorem.words(4),
    invalidDate: faker.lorem.sentence(),
    invalidTime,
    notBefore: (date) => `≥ ${date}`,
    notAfter: (date) => `≤ ${date}`,
  };

  function posted(canvasElement: HTMLElement): FormDataEntryValue | null {
    const form = canvasElement.querySelector("form");
    return form === null ? null : new FormData(form).get("start");
  }
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: timeLabel });
    await expect(input).toHaveValue("19:30");
    await expect(input).toHaveAttribute("placeholder", "hh:mm");
    await expect(posted(canvasElement)).toBe("19:30");
  }}
>
  {#snippet template()}
    <ControlLocale tag="en-US" {labels}>
      <form><TimeInput name="start" value="19:30" aria-label={timeLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Typed"
  args={{ onchange: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: timeLabel });
    await userEvent.type(input, "930");
    await userEvent.tab();
    await expect(input).toHaveValue("09:30");
    await expect(posted(canvasElement)).toBe("09:30");
    await expect(args.onchange).toHaveBeenCalledOnce();
    await expect(args.onchange).toHaveBeenCalledWith("09:30");
  }}
>
  {#snippet template(args)}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" aria-label={timeLabel} onchange={args.onchange} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="TypedInFull"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: timeLabel }), "1800");
    await expect(posted(canvasElement)).toBe("18:00");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" aria-label={timeLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="Invalid"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: timeLabel });
    await userEvent.clear(input);
    await userEvent.type(input, "25:00");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveProperty("validationMessage", invalidTime);
    await expect(posted(canvasElement)).toBe("19:30");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" value="19:30" aria-label={timeLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="InAField"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: fieldLabel })).toBeRequired();
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <Field label={fieldLabel}><TimeInput name="start" required /></Field>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="FixingOneDigit"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: timeLabel });
    await userEvent.type(input, "1", { initialSelectionStart: 1, initialSelectionEnd: 2 });
    await expect(input).toHaveValue("11:30");
    await expect(posted(canvasElement)).toBe("11:30");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" value="19:30" aria-label={timeLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="SystemPickerValue"
  play={async ({ canvas, canvasElement }) => {
    const system = canvasElement.querySelector('input[type="time"]');
    if (!(system instanceof HTMLInputElement)) {
      throw new TypeError("No system picker");
    }
    await expect(system).toHaveValue("19:30");
    await expect(system).toHaveAttribute("aria-hidden", "true");
    await expect(system).not.toBeVisible();
    system.value = "08:15";
    system.dispatchEvent(new Event("change", { bubbles: true }));
    await expect(canvas.getByRole("textbox", { name: timeLabel })).toHaveValue("08:15");
    await expect(posted(canvasElement)).toBe("08:15");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" value="19:30" aria-label={timeLabel} /></form>
    </ControlLocale>
  {/snippet}
</Story>

<Story
  name="ReadOnly"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: timeLabel })).toHaveAttribute("readonly");
    await expect(canvasElement.querySelector('input[type="time"]')).toBeNull();
    await expect(posted(canvasElement)).toBe("19:30");
  }}
>
  {#snippet template()}
    <ControlLocale tag="de-DE" {labels}>
      <form><TimeInput name="start" value="19:30" aria-label={timeLabel} readonly /></form>
    </ControlLocale>
  {/snippet}
</Story>
