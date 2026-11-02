<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Select from "./Select.svelte";

  const { Story } = defineMeta({ title: "Components/Select" });

  const { dealType } = getIntlayer("enums", "de");
</script>

<Story
  name="Default"
  asChild
  play={async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Deal" });
    await expect(select).toHaveValue("fixedFee");
    await userEvent.selectOptions(select, dealType.doorDeal);
    await expect(select).toHaveValue("doorDeal");
  }}
>
  <Field id="dealType" label="Deal">
    <Select id="dealType" options={dealType} value="fixedFee" />
  </Field>
</Story>
