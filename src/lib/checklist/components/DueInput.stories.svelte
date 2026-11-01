<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import DueInput from "./DueInput.svelte";

  const { Story } = defineMeta({
    title: "Checklist/DueInput",
    component: DueInput,
    args: { amount: 4, unit: "weeksBefore" },
  });
</script>

<Story
  name="Before the gig"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("spinbutton", { name: "Anzahl" })).toHaveValue(4);
    await expect(canvas.getByRole("combobox", { name: "Fällig" })).toHaveDisplayValue(
      "Wochen vorher",
    );
  }}
/>

<Story
  name="Without a date"
  args={{ amount: null, unit: "none" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("spinbutton", { name: "Anzahl" })).toBeNull();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Fällig" }), "Tage danach");
    await expect(canvas.getByRole("spinbutton", { name: "Anzahl" })).toBeVisible();
  }}
/>
