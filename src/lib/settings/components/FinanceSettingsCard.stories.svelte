<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildSettings } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import FinanceSettingsCard from "./FinanceSettingsCard.svelte";

  const de = getIntlayer("FinanceSettingsCard", "de");
  const en = getIntlayer("FinanceSettingsCard", "en");
  const settings = buildSettings({ bandCutPercent: 10, engineerMinimum: 150 });

  const { Story } = defineMeta({
    title: "Settings/FinanceSettingsCard",
    component: FinanceSettingsCard,
    args: { settings, errors: {} },
  });
</script>

<Story
  name="Editor"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByLabelText(de.bandCutPercent)).toHaveValue("10");
    await expect(canvas.getByLabelText(de.engineerMinimum)).toHaveValue("150");
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/finance");
  }}
/>

<Story
  name="Engineer before the cut"
  args={{ settings: buildSettings({ engineerBeforeCut: true }) }}
  play={async ({ canvas, userEvent }) => {
    const order = canvas.getByRole("switch", { name: de.engineerBeforeCut });
    await expect(order).toBeChecked();
    await expect(order).toHaveAccessibleDescription(de.engineerBeforeCutHint);

    await userEvent.click(canvas.getByText(de.engineerBeforeCut));

    await expect(order).not.toBeChecked();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { bandCutPercent: "Höchstens 100 %" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.bandCutPercent)).toHaveAccessibleDescription(
      /Höchstens 100 %/u,
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.bandCutPercent)).toBeDisabled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.engineerMinimum)).toHaveValue("150");
    await expect(canvas.getByRole("switch", { name: en.engineerBeforeCut })).not.toBeChecked();
  }}
/>
