<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import type { VenueId } from "#lib/ids.js";
  import type { QuickCreateResult } from "#lib/quickCreate.js";
  import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import QuickCreateForm from "./QuickCreateForm.svelte";

  const de = getIntlayer("QuickCreateForm", "de");
  const en = getIntlayer("QuickCreateForm", "en");
  const query = faker.company.name();
  const title = faker.lorem.words(2);
  const cityLabel = faker.lorem.word();
  const linkLabel = faker.lorem.words(2);
  const created = { id: fakeId("venue"), name: query, city: "" };
  const message = faker.lorem.sentence();
  const addressLabel = faker.lorem.word();
  const found = buildPickedAddress();
  const search = fn(() => Promise.resolve([found]));
  const addressSearch = getIntlayer("AddressPicker", "de");

  function answering(result: QuickCreateResult<VenueId>) {
    return fn(() => Promise.resolve(result));
  }

  function step() {
    return { query, back: fn(), select: fn() };
  }

  const { Story } = defineMeta({
    title: "Components/QuickCreateForm",
    component: QuickCreateForm,
    args: {
      title,
      fields: [
        { key: "city", label: cityLabel },
        { key: "link", label: linkLabel, inputmode: "url" },
      ],
      quickCreate: answering({ ok: true, created }),
      oncreated: fn(),
    },
  });
</script>

<Story
  name="Creates and selects"
  args={{ step: step() }}
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: title })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.name })).toHaveValue(query);
    await userEvent.type(canvas.getByRole("textbox", { name: linkLabel }), "band.de");
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({ name: query, city: "", link: "band.de" });
    await expect(args.oncreated).toHaveBeenCalledWith(created);
    await expect(args.step.select).toHaveBeenCalledWith(created.id);
  }}
/>

<Story
  name="Creates with a picked address"
  args={{
    step: step(),
    fields: [{ key: "address", label: addressLabel, kind: "address", search }],
  }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: addressLabel }));
    await userEvent.type(canvas.getByRole("combobox", { name: addressSearch.search }), "Ulm");
    await userEvent.click(
      await canvas.findByRole("option", { name: new RegExp(RegExp.escape(found.street), "u") }),
    );
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(args.quickCreate).toHaveBeenCalledWith({
      name: query,
      address: found.street,
      postalCode: found.postalCode,
      city: found.city,
      lat: String(found.lat),
      lon: String(found.lon),
    });
  }}
/>

<Story
  name="Takes a link without a scheme"
  args={{ step: step() }}
  play={async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("textbox", { name: linkLabel });
    await userEvent.type(link, "band.de");

    await expect(link).toHaveAttribute("inputmode", "url");
    await expect(link).toBeValid();
  }}
/>

<Story
  name="Creates once on a double Enter"
  args={{ step: step(), quickCreate: fn(() => new Promise<QuickCreateResult<VenueId>>(() => {})) }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: de.name }), "{Enter}{Enter}");

    await expect(args.quickCreate).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Shows a field error at its field"
  args={{ step: step(), quickCreate: answering({ ok: false, errors: { city: message } }) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(canvas.getByRole("textbox", { name: cityLabel })).toHaveAccessibleDescription(
      message,
    );
    await expect(canvas.queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="Shows an error that has no field"
  args={{ step: step(), quickCreate: answering({ ok: false, errors: { notes: message } }) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(message);
  }}
/>

<Story
  name="Shows a general error"
  args={{ step: step(), quickCreate: answering({ ok: false, errors: { _: message } }) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(message);
  }}
/>

<Story
  name="Says when creating failed"
  args={{ step: step(), quickCreate: answering({ ok: false, errors: {} }) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.create }));

    await expect(await canvas.findByRole("alert")).toHaveTextContent(de.failed);
  }}
/>

<Story
  name="Cancel goes back"
  args={{ step: step() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));

    await expect(args.step.back).toHaveBeenCalledOnce();
    await expect(args.quickCreate).not.toHaveBeenCalled();
  }}
/>

<Story
  name="English"
  args={{ step: step() }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.create })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.name })).toHaveValue(query);
  }}
/>
