<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { dealTypes } from "#lib/labels.js";

  import Field from "./Field.svelte";
  import Select from "./Select.svelte";

  const { Story } = defineMeta({ title: "Components/Select" });
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Deal" });
    await expect(select).toHaveValue("fixedFee");
    await userEvent.selectOptions(select, dealTypes.doorDeal);
    await expect(select).toHaveValue("doorDeal");
  }}
>
  <Field id="dealType" label="Deal">
    <Select id="dealType" options={dealTypes} value="fixedFee" />
  </Field>
</Story>
