<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, spyOn, within } from "storybook/test";
  import { assert } from "vitest";

  import { addressLine } from "#lib/address/address.js";
  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildGigAccommodation, buildMember } from "#lib/testing/fixtures.js";
  import { buildLodging } from "#lib/testing/hospitalityFixtures.js";

  import AccommodationForm from "./AccommodationForm.svelte";

  const [max, lena, kim] = [buildMember(), buildMember(), buildMember()];
  const members = [max, lena, kim];
  const coming = [max.id, lena.id, kim.id];
  const friends = buildLodging({ type: "private", beds: 3, guestIds: [max.id] });
  const backstage = buildLodging({ type: "promoter", beds: 2, guestIds: [lena.id] });
  const several = buildGigAccommodation({ spots: [friends, backstage] });

  const de = getIntlayer("AccommodationForm", "de");
  const en = getIntlayer("AccommodationForm", "en");
  const picker = getIntlayer("GuestPicker", "de");
  const { validation } = getIntlayer("messages", "de");
  const addressSearch = getIntlayer("AddressPicker", "de");
  const hotel = buildPickedAddress({ name: "Hotel Garni" });

  const { Story } = defineMeta({
    title: "Hospitality/AccommodationForm",
    component: AccommodationForm,
    args: {
      accommodation: several,
      coming,
      members,
      errors: {},
    },
  });
</script>

<Story
  name="Editing"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("group", { name: friends.name })).toBeVisible();
    const groups = canvas.getAllByRole("group", { name: picker.label });
    await expect(groups).toHaveLength(2);
    const [, second] = groups;
    assert(second);
    await userEvent.click(
      within(second).getByRole("button", { name: new RegExp(`^${RegExp.escape(kim.name)}`, "u") }),
    );
    await userEvent.click(
      within(second).getByRole("button", { name: new RegExp(`^${RegExp.escape(max.name)}`, "u") }),
    );
    await expect(posted(canvasElement, "spots")).toMatchObject([
      { guestIds: [] },
      { guestIds: [lena.id, kim.id, max.id] },
    ]);
    await userEvent.click(canvas.getByRole("button", { name: de.addSpot }));
    await expect(posted(canvasElement, "spots")).toHaveLength(3);
    await expect(
      canvas.getByRole("group", { name: String(de.numbered({ number: 3 })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="SwitchToNotNeeded"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.notNeeded }));
    await expect(canvas.getByRole("button", { name: de.notNeeded })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.queryByRole("button", { name: de.addSpot })).toBeNull();
    await expect(
      canvasElement.querySelector<HTMLInputElement>('input[name="notNeeded"]')?.value,
    ).toBe("on");
    await expect(posted(canvasElement, "spots")).toHaveLength(2);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { spots: validation.guestTwice } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.guestTwice)).toBeVisible();
    await expect(canvas.getAllByRole("textbox", { name: de.linkOrBooking })[0]).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.needed })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getAllByRole("combobox", { name: en.type })[0]).toHaveValue("private");
  }}
/>

<Story
  name="MaxLengths"
  play={async ({ canvas }) => {
    for (const [name, max] of [
      [de.name, 200],
      [de.contact, 200],
      [de.notes, 5000],
    ] as const) {
      const [first] = canvas.getAllByRole("textbox", { name: String(name) });
      await expect(first).toHaveAttribute("maxlength", String(max));
    }
  }}
/>

<Story
  name="Picks a spot's address"
  beforeEach={() => {
    spyOn(globalThis, "fetch").mockResolvedValue(Response.json([hotel]));
  }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [first] = canvas.getAllByRole("button", { name: de.address });
    assert(first);
    await expect(first).toHaveTextContent(friends.address);
    await userEvent.click(first);
    await userEvent.type(canvas.getByRole("combobox", { name: addressSearch.search }), "Garni");
    await userEvent.click(await canvas.findByRole("option", { name: /Hotel Garni/u }));

    await expect(posted(canvasElement, "spots")).toMatchObject([
      { address: addressLine(hotel), lat: hotel.lat, lon: hotel.lon },
      { address: backstage.address, lat: null, lon: null },
    ]);
  }}
/>

<Story
  name="Marks an address that needs picking again"
  args={{
    accommodation: buildGigAccommodation({
      spots: [friends, { ...backstage, lat: 48.4, lon: 9.98 }],
    }),
  }}
  play={async ({ canvas }) => {
    const [unpicked, picked] = canvas.getAllByRole("button", { name: de.address });
    assert(unpicked && picked);
    await expect(unpicked).toHaveAccessibleDescription(
      new RegExp(validation.addressNotPicked, "u"),
    );
    await expect(picked).not.toHaveAccessibleDescription(
      new RegExp(validation.addressNotPicked, "u"),
    );
  }}
/>
