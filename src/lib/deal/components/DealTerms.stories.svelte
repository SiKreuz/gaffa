<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import DealTerms from "./DealTerms.svelte";

  const de = getIntlayer("DealTerms", "de");
  const en = getIntlayer("DealTerms", "en");
  const feeError = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Deal/DealTerms",
    component: DealTerms,
    args: { errors: {} },
  });
</script>

<Story
  name="Fixed fee"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByLabelText(de.dealType)).toHaveValue("fixedFee");
    await userEvent.type(canvas.getByLabelText(de.feeLabel.fee), "1250,5");

    await expect(canvas.getByLabelText(de.feeLabel.fee)).toHaveValue("1250,5");
    await expect(canvas.queryByLabelText(de.doorPercent)).toBeNull();
    await expect(canvas.queryByLabelText(de.rent)).toBeNull();
  }}
/>

<Story
  name="Door deal asks only for the share"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText(de.dealType), "doorDeal");

    await expect(canvas.getByLabelText(de.doorPercent)).toBeVisible();
    await expect(canvas.queryByLabelText(de.feeLabel.fee)).toBeNull();
  }}
/>

<Story
  name="Versus asks for guarantee and share"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText(de.dealType), "versus");

    await expect(canvas.getByLabelText(de.feeLabel.guarantee)).toBeVisible();
    await expect(canvas.getByLabelText(de.doorPercent)).toBeVisible();
  }}
/>

<Story
  name="Venue rental asks for the rent"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText(de.dealType), "venueRental");

    await expect(canvas.getByLabelText(de.rent)).toBeVisible();
    await expect(canvas.queryByLabelText(de.feeLabel.fee)).toBeNull();
  }}
/>

<Story
  name="Unpaid asks for nothing"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText(de.dealType), "unpaid");

    await expect(canvas.getByText(de.noAmount)).toBeVisible();
    await expect(canvas.queryByRole("textbox")).toBeNull();
  }}
/>

<Story
  name="A request asks for a fee"
  args={{ asked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.askedFee)).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { fee: feeError } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.feeLabel.fee)).toHaveAccessibleDescription(
      new RegExp(feeError, "u"),
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.dealType)).toBeVisible();
    await expect(canvas.getByLabelText(en.feeLabel.fee)).toBeVisible();
  }}
/>
