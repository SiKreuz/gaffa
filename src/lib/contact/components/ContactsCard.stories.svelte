<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildContact } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ContactsCard from "./ContactsCard.svelte";

  const venueId = "0195f0a4-7b3c-7d2e-9f10-2a3b4c5d6e7f";
  const booker = buildContact({
    owners: [{ kind: "venue", id: venueId }],
    roles: ["booker", "tech"],
  });
  const actId = "0195f0a4-7b3c-7d2e-9f10-aaaaaaaaaaaa";
  const manager = buildContact({ owners: [{ kind: "act", id: actId }], roles: ["booker"] });

  const { Story } = defineMeta({
    title: "Contact/ContactsCard",
    component: ContactsCard,
    args: { owner: { kind: "venue", id: venueId }, contacts: [booker], errors: {} },
  });

  const de = getIntlayer("ContactsCard", "de");
  const en = getIntlayer("ContactsCard", "en");
  const enums = { de: getIntlayer("enums", "de"), en: getIntlayer("enums", "en") };
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.contacts })).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.name })).toHaveAttribute(
      "href",
      `/venues/${venueId}/contacts/${booker.id}`,
    );
    await expect(canvas.getByText(enums.de.contactRole.booker)).toBeVisible();
    await expect(canvas.getByText(enums.de.contactRole.tech)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.call({ name: booker.name }) })).toBeVisible();
    await expect(canvas.getByText(de.inherited.venue)).toBeVisible();
  }}
/>

<Story
  name="Act"
  args={{ owner: { kind: "act", id: actId }, contacts: [manager] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: manager.name })).toHaveAttribute(
      "href",
      `/acts/${actId}/contacts/${manager.id}`,
    );
    await expect(canvas.getByText(de.inherited.act)).toBeVisible();
  }}
/>

<Story
  name="ActEmpty"
  args={{ owner: { kind: "act", id: actId }, contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty.act)).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty.venue)).toBeVisible();
  }}
/>

<Story
  name="Creating"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.newContact }));

    const name = canvas.getByRole("textbox", { name: getIntlayer("ContactFields", "de").name });
    await expect(name).toBeVisible();
    await expect(name.closest("form")).toHaveAttribute("action", "?/createContact");
    await expect(canvas.getByRole("button", { name: de.create })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ values: { name: "" }, errors: { name: "Bitte einen Namen angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Namen angeben")).toBeVisible();
  }}
/>

<Story
  name="InvalidCancelled"
  args={{ values: { name: "" }, errors: { name: "Bitte einen Namen angeben" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));

    await expect(canvas.queryByRole("button", { name: de.create })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.newContact })).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: booker.name })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.newContact })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: en.contacts })).toBeVisible();
    await expect(canvas.getByText(enums.en.contactRole.tech)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.write({ name: booker.name }) })).toBeVisible();
    await expect(canvas.getByText(en.inherited.venue)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: en.newContact }));

    await expect(canvas.getByRole("button", { name: en.cancel })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.create })).toBeVisible();
  }}
/>
