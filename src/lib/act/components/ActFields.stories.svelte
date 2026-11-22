<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildAct } from "#lib/testing/actFixtures.js";

  import ActFields from "./ActFields.svelte";

  const act = buildAct();
  const nameError = "Bitte einen Namen angeben";

  const { Story } = defineMeta({ title: "Act/ActFields", component: ActFields });

  const de = getIntlayer("ActFields", "de");
  const en = getIntlayer("ActFields", "en");
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue("");
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveAttribute("name", "name");
  }}
/>

<Story
  name="Filled"
  args={{ act }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(act.name);
    await expect(canvas.getByRole("textbox", { name: de.city })).toHaveValue(act.city);
    await expect(canvas.getByRole("textbox", { name: de.link })).toHaveValue(act.link);
    await expect(canvas.getByRole("textbox", { name: de.notes })).toHaveValue(act.notes);
  }}
/>

<Story
  name="Invalid"
  args={{ values: { name: "", city: "Hamburg" }, errors: { name: nameError } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(nameError)).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.city })).toHaveValue("Hamburg");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.city })).toBeVisible();
  }}
/>
