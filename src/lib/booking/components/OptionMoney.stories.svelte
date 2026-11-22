<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";

  import OptionMoney from "./OptionMoney.svelte";

  const de = getIntlayer("OptionMoney", "de");

  const { Story } = defineMeta({
    title: "Booking/OptionMoney",
    component: OptionMoney,
    args: { option: buildBookingOption({ net: 1150 }) },
  });
</script>

<Story
  name="Estimate"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^≈ 1\.150\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Fixed"
  args={{ option: buildBookingOption({ status: "pending", dealType: "fixedFee", fee: 1400 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^1\.400\s€ fix$/u)).toBeVisible();
  }}
/>

<Story
  name="Door"
  args={{ option: buildBookingOption({ dealType: "doorDeal", net: 640 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^Tür ≈ 640\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Unknown"
  args={{ option: buildBookingOption({ net: null }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("–")).toBeVisible();
    await expect(canvas.getByText(de.unknown)).toBeInTheDocument();
  }}
/>

<Story
  name="English"
  args={{ option: buildBookingOption({ dealType: "doorDeal", net: 640 }) }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^Door ≈ €640$/u)).toBeVisible();
  }}
/>
