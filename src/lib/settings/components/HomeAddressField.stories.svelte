<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { addressLine } from "#lib/address/address.js";
  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
  import { buildSettings } from "#lib/testing/fixtures.js";

  import HomeAddressField from "./HomeAddressField.svelte";

  const de = getIntlayer("HomeAddressField", "de");
  const en = getIntlayer("HomeAddressField", "en");
  const picker = getIntlayer("AddressPicker", "de");
  const { validation } = getIntlayer("messages", "de");
  const settings = buildSettings({ homeLat: 48.4, homeLon: 9.98 });
  const found = buildPickedAddress();

  const { Story } = defineMeta({
    title: "Settings/HomeAddressField",
    component: HomeAddressField,
    args: { home: settings, search: fn(() => Promise.resolve([found])) },
  });

  function posted(canvasElement: HTMLElement, name: string): string | undefined {
    return canvasElement.querySelector<HTMLInputElement>(`input[name=${name}]`)?.value;
  }
</script>

<Story
  name="Shows the stored home address"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: de.homeAddress })).toHaveTextContent(
      settings.homeAddress,
    );
    await expect(posted(canvasElement, "homeAddress")).toBe(settings.homeAddress);
    await expect(posted(canvasElement, "homeLat")).toBe("48.4");
  }}
/>

<Story
  name="Picks a new home address"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.homeAddress }));
    await userEvent.type(canvas.getByRole("combobox", { name: picker.search }), found.city);
    await userEvent.click(
      await canvas.findByRole("option", { name: new RegExp(RegExp.escape(found.street), "u") }),
    );

    await expect(posted(canvasElement, "homeAddress")).toBe(addressLine(found));
    await expect(posted(canvasElement, "homeLat")).toBe(String(found.lat));
    await expect(posted(canvasElement, "homeLon")).toBe(String(found.lon));
  }}
/>

<Story
  name="Shows that the address was not picked"
  args={{ error: validation.addressNotPicked }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.addressNotPicked)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.homeAddress })).toBeVisible();
    await expect(canvas.getByText(en.homeAddressHint)).toBeVisible();
  }}
/>
