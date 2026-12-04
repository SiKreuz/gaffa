<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Field from "./Field.svelte";
  import Select from "./Select.svelte";

  const { Story } = defineMeta({ title: "UI/Select" });

  const label = faker.lorem.words(1);
  const fixedFee = faker.lorem.words(2);
  const doorDeal = faker.lorem.words(3);
  const tourLabel = faker.lorem.words(4);
  const noTour = faker.lorem.words(5);
  const tour = faker.lorem.words(6);
  const dealTypes = { fixedFee, doorDeal };
</script>

<Story
  name="Options"
  asChild
  play={async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: label });
    await expect(select).toHaveValue("fixedFee");
    await userEvent.selectOptions(select, doorDeal);
    await expect(select).toHaveValue("doorDeal");
  }}
>
  <Field {label}>
    <Select name="dealType" options={dealTypes} value="fixedFee" />
  </Field>
</Story>

<Story
  name="CustomOptions"
  asChild
  play={async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: tourLabel });
    await expect(select).toHaveValue("");
    await expect(canvas.getByRole("option", { name: tour })).toBeInTheDocument();
  }}
>
  <Select name="tourId" aria-label={tourLabel} value="">
    <option value="">{noTour}</option>
    <option value="summer">{tour}</option>
  </Select>
</Story>
