<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import Field from "@gaffa/ui/Field.svelte";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
  import { buildVenue } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import VenuePicker from "./VenuePicker.svelte";

  const de = getIntlayer("VenuePicker", "de");
  const en = getIntlayer("VenuePicker", "en");
  const form = getIntlayer("QuickCreateForm", "de");
  const label = faker.lorem.words(2);
  const venues = [buildVenue(), buildVenue()];
  const typed = faker.company.name();
  const found = buildPickedAddress();
  const { city } = found;
  const addressSearch = getIntlayer("AddressPicker", "de");

  const { Story } = defineMeta({
    title: "Venue/VenuePicker",
    component: VenuePicker,
    args: {
      venues,
      name: "venueId",
      addressSearch: fn(() => Promise.resolve([found])),
      quickCreate: fn(() =>
        Promise.resolve({
          ok: true as const,
          created: { id: fakeId("venue"), name: typed, city },
        }),
      ),
    },
  });
</script>

{#snippet field(args: ComponentProps<typeof VenuePicker>)}
  <Field {label}><VenuePicker {...args} /></Field>
{/snippet}

<Story
  name="Lists the venues with their city"
  template={field}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: label });
    await expect(trigger).toHaveTextContent(de.placeholder);
    await userEvent.click(trigger);

    for (const venue of venues) {
      await expect(
        canvas.getByRole("option", { name: new RegExp(RegExp.escape(venue.name), "u") }),
      ).toHaveTextContent(venue.city);
    }
  }}
/>

<Story
  name="Creates a venue with its address"
  template={field}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: label }));
    await userEvent.type(canvas.getByRole("combobox"), typed);
    await userEvent.click(canvas.getByRole("option", { name: de.createLabel({ query: typed }) }));
    await expect(await canvas.findByText(de.createTitle)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.address }));
    await userEvent.type(canvas.getByRole("combobox", { name: addressSearch.search }), city);
    await userEvent.click(
      await canvas.findByRole("option", { name: new RegExp(RegExp.escape(found.street), "u") }),
    );
    await userEvent.click(canvas.getByRole("button", { name: form.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({
      name: typed,
      address: found.street,
      postalCode: found.postalCode,
      city,
      lat: String(found.lat),
      lon: String(found.lon),
    });
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(typed);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  template={field}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: label })).toHaveTextContent(en.placeholder);
  }}
/>
