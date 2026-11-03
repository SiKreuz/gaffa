<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Select from "./Select.svelte";

  const { Story } = defineMeta({ title: "UI/Select" });

  const dealTypes = { fixedFee: "Festgage", doorDeal: "Door Deal" };
</script>

<Story
  name="Options"
  asChild
  play={async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Deal" });
    await expect(select).toHaveValue("fixedFee");
    await userEvent.selectOptions(select, "Door Deal");
    await expect(select).toHaveValue("doorDeal");
  }}
>
  <Field label="Deal">
    <Select name="dealType" options={dealTypes} value="fixedFee" />
  </Field>
</Story>

<Story
  name="CustomOptions"
  asChild
  play={async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Tour" });
    await expect(select).toHaveValue("");
    await expect(canvas.getByRole("option", { name: "Sommer" })).toBeInTheDocument();
  }}
>
  <Select name="tourId" aria-label="Tour" value="">
    <option value="">Keine Tour</option>
    <option value="summer">Sommer</option>
  </Select>
</Story>
