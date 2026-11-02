<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import DueInput from "./DueInput.svelte";

  const de = getIntlayer("DueInput", "de");
  const en = getIntlayer("DueInput", "en");

  const { Story } = defineMeta({
    title: "Checklist/DueInput",
    component: DueInput,
    args: { amount: 4, unit: "weeksBefore" },
  });
</script>

<Story
  name="Before the gig"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("spinbutton", { name: de.amount })).toHaveValue(4);
    await expect(canvas.getByRole("combobox", { name: de.due })).toHaveDisplayValue(
      de.unit.weeksBefore,
    );
  }}
/>

<Story
  name="Without a date"
  args={{ amount: null, unit: "none" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("spinbutton", { name: de.amount })).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.due }),
      de.unit.daysAfter,
    );
    await expect(canvas.getByRole("spinbutton", { name: de.amount })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("spinbutton", { name: en.amount })).toHaveValue(4);
    await expect(canvas.getByRole("combobox", { name: en.due })).toHaveDisplayValue(
      en.unit.weeksBefore,
    );
  }}
/>
