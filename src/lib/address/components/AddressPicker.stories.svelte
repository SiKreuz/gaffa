<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";

  import type { AddressSearch } from "../addressSearch";
  import AddressPicker from "./AddressPicker.svelte";

  const de = getIntlayer("AddressPicker", "de");
  const en = getIntlayer("AddressPicker", "en");
  const label = "Adresse";
  const club = buildPickedAddress({ name: "Roxy" });
  const house = buildPickedAddress();
  const typed = faker.location.street();
  const failingLater = fn<AddressSearch>(() => Promise.resolve([club, house]));
  const names = {
    line: "homeAddress",
    street: "address",
    postalCode: "postalCode",
    city: "city",
    lat: "lat",
    lon: "lon",
  };

  const { Story } = defineMeta({
    title: "Address/AddressPicker",
    component: AddressPicker,
    args: { names, search: fn(() => Promise.resolve([club, house])) },
  });

  function posted(canvasElement: HTMLElement, name: string): string | undefined {
    return canvasElement.querySelector<HTMLInputElement>(`input[name=${name}]`)?.value;
  }
</script>

{#snippet field(args: ComponentProps<typeof AddressPicker>)}
  <Field {label}><AddressPicker {...args} /></Field>
{/snippet}

<Story
  name="Picks a found address"
  args={{ onchange: fn() }}
  template={field}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await userEvent.click(trigger);
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), "roxy");
    await userEvent.click(await canvas.findByRole("option", { name: /Roxy/u }));

    await expect(args.search).toHaveBeenLastCalledWith("roxy");
    await expect(trigger).toHaveTextContent("Roxy");
    await expect(posted(canvasElement, "homeAddress")).toBe(
      `${club.street}, ${club.postalCode} ${club.city}`,
    );
    await expect(posted(canvasElement, "address")).toBe(club.street);
    await expect(posted(canvasElement, "postalCode")).toBe(club.postalCode);
    await expect(posted(canvasElement, "city")).toBe(club.city);
    await expect(posted(canvasElement, "lat")).toBe(String(club.lat));
    await expect(posted(canvasElement, "lon")).toBe(String(club.lon));
    await expect(args.onchange).toHaveBeenCalledWith(club);
  }}
/>

<Story
  name="Posts nothing until an address is picked"
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), typed);

    await expect(await canvas.findAllByRole("option")).toHaveLength(2);
    await expect(canvas.getByRole("status")).toHaveTextContent(String(de.found({ count: 2 })));
    await expect(posted(canvasElement, "homeAddress")).toBe("");
    await expect(posted(canvasElement, "lat")).toBe("");
  }}
/>

<Story
  name="Waits for three characters"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), "Ul");

    await expect(canvas.getByRole("status")).toHaveTextContent(de.short);
    await expect(args.search).not.toHaveBeenCalled();
  }}
/>

<Story
  name="Says when the search is unavailable"
  args={{ search: fn(() => Promise.resolve("unavailable" as const)) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), "Ulm");

    await expect(await canvas.findByText(de.unavailable)).toBeVisible();
  }}
/>

<Story
  name="Shows and clears a stored address"
  args={{ value: { ...house, lat: null, lon: null } }}
  template={field}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(house.street);
    await expect(posted(canvasElement, "address")).toBe(house.street);
    await expect(posted(canvasElement, "lat")).toBe("");

    await userEvent.click(canvas.getByRole("button", { name: de.clear }));
    await expect(posted(canvasElement, "address")).toBe("");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));

    await expect(canvas.getByRole("combobox", { name: en.search })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent(en.short);
  }}
/>

<Story
  name="Says when it is searching"
  args={{ search: fn(() => new Promise<never>(() => {})) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), typed);

    await expect(canvas.getByRole("status")).toHaveTextContent(de.searching);
  }}
/>

<Story
  name="Says when nothing is found"
  args={{ search: fn(() => Promise.resolve([])) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), typed);

    await expect(await canvas.findByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="Drops the results of an earlier query"
  args={{ search: failingLater }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    const search = canvas.getByRole("combobox", { name: de.search });
    await userEvent.type(search, typed);
    await expect(await canvas.findAllByRole("option")).toHaveLength(2);
    failingLater.mockImplementation(() => Promise.resolve("unavailable"));
    await userEvent.type(search, " 1");

    await expect(canvas.queryAllByRole("option")).toHaveLength(0);
    await expect(await canvas.findByText(de.unavailable)).toBeVisible();
  }}
/>

<Story
  name="Credits Geoapify under its suggestions"
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.queryByRole("link", { name: de.geoapify })).toBeNull();
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), typed);
    await expect(await canvas.findAllByRole("option")).toHaveLength(2);

    await expect(canvas.getByRole("link", { name: de.geoapify })).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.osm })).toHaveAttribute(
      "href",
      "https://www.openstreetmap.org/copyright",
    );
    await expect(canvas.getByRole("link", { name: de.geoapify })).toHaveAttribute(
      "target",
      "_blank",
    );
  }}
/>

<Story
  name="Credits no one when nothing is found"
  args={{ search: fn(() => Promise.resolve([])) }}
  template={field}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox", { name: de.search }), typed);
    await expect(await canvas.findByText(de.empty)).toBeVisible();

    await expect(canvas.queryByRole("link", { name: de.geoapify })).toBeNull();
  }}
/>
