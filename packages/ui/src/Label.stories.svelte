<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Label from "./Label.svelte";

  const { Story } = defineMeta({ title: "UI/Label" });
</script>

<Story
  name="Legend"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Status" })).toBeVisible();
  }}
>
  <fieldset>
    <Label as="legend">Status</Label>
    <label><input type="radio" name="status" value="option" /> Option</label>
  </fieldset>
</Story>

<Story
  name="LabelsAGroup"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Rollen" })).toBeVisible();
  }}
>
  <div role="group" aria-labelledby="roles">
    <Label id="roles">Rollen</Label>
  </div>
</Story>

<Story
  name="Text"
  asChild
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Autos")).toBeVisible();
  }}
>
  <Label>Autos</Label>
</Story>
