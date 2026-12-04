<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import DateInput from "@gaffa/ui/DateInput.svelte";
  import TimeInput from "@gaffa/ui/TimeInput.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import ControlLocaleProvider from "./ControlLocaleProvider.svelte";

  const { Story } = defineMeta({ title: "I18n/ControlLocaleProvider" });

  const de = getIntlayer("ControlLocaleProvider", "de");
  const en = getIntlayer("ControlLocaleProvider", "en");
  const dateLabel = faker.lorem.words(2);
  const timeLabel = faker.lorem.words(3);
</script>

<Story
  name="German"
  play={async ({ canvas, userEvent }) => {
    const date = canvas.getByRole("textbox", { name: dateLabel });
    await expect(date).toHaveValue("04.12.2026");
    await expect(date).toHaveAttribute("placeholder", de.datePlaceholder);
    await expect(canvas.getByRole("button", { name: de.openCalendar })).toBeVisible();
    await userEvent.clear(date);
    await userEvent.type(date, "1.12.2026");
    await userEvent.tab();
    await expect(date).toHaveAccessibleDescription(de.notBefore({ date: "03.12.2026" }));
    await expect(canvas.getByRole("textbox", { name: timeLabel })).toHaveAttribute(
      "placeholder",
      de.timePlaceholder,
    );
  }}
>
  {#snippet template()}
    <ControlLocaleProvider locale="de">
      <DateInput value="2026-12-04" min="2026-12-03" aria-label={dateLabel} />
      <TimeInput aria-label={timeLabel} />
    </ControlLocaleProvider>
  {/snippet}
</Story>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    const date = canvas.getByRole("textbox", { name: dateLabel });
    await expect(date).toHaveValue("12/04/2026");
    await expect(date).toHaveAttribute("placeholder", en.datePlaceholder);
    await expect(canvas.getByRole("button", { name: en.openCalendar })).toBeVisible();
    await userEvent.clear(date);
    await userEvent.type(date, "12/31/2026");
    await userEvent.tab();
    await expect(date).toHaveAccessibleDescription(en.notAfter({ date: "12/24/2026" }));
  }}
>
  {#snippet template()}
    <ControlLocaleProvider locale="en">
      <DateInput value="2026-12-04" max="2026-12-24" aria-label={dateLabel} />
      <TimeInput aria-label={timeLabel} />
    </ControlLocaleProvider>
  {/snippet}
</Story>
