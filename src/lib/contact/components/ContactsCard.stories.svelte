<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { actIdSchema, venueIdSchema } from "#lib/ids.js";
  import { buildContact } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import ContactsCard from "./ContactsCard.svelte";

  const venueId = venueIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-2a3b4c5d6e7f");
  const booker = buildContact({
    owners: [{ kind: "venue", id: venueId }],
    roles: ["booker", "tech"],
  });
  const actId = actIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-aaaaaaaaaaaa");
  const manager = buildContact({ owners: [{ kind: "act", id: actId }], roles: ["booker"] });
  const other = buildContact({ owners: [] });

  const { Story } = defineMeta({
    title: "Contact/ContactsCard",
    component: ContactsCard,
    args: {
      owner: { kind: "venue", id: venueId },
      contacts: [booker],
      choices: [booker, other],
      errors: {},
    },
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
      `/contacts/${booker.id}`,
    );
    const badge = { selector: "[data-slot=badge]" };
    await expect(canvas.getByText(enums.de.contactRole.booker, badge)).toBeVisible();
    await expect(canvas.getByText(enums.de.contactRole.tech, badge)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.call({ name: booker.name }) })).toBeVisible();
    await expect(canvas.getByText(de.inherited.venue)).toBeVisible();
  }}
/>

<Story
  name="Removes an assignment"
  play={async ({ canvas }) => {
    const remove = canvas.getByRole("button", { name: de.remove({ name: booker.name }) });

    await expect(remove.closest("form")).toHaveAttribute("action", "?/unassignContact");
    await expect(remove.closest("form")?.querySelector("[name=contactId]")).toHaveValue(booker.id);
  }}
/>

<Story
  name="Assigns a contact"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.pick }));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(other.name), "u") }),
    );

    const submit = canvas.getByRole("button", { name: de.assign });
    await expect(submit.closest("form")).toHaveAttribute("action", "?/assignContact");
    await expect(submit.closest("form")?.querySelector("[name=contactId]")).toHaveValue(other.id);
  }}
/>

<Story
  name="Offers only unassigned contacts"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.pick }));

    await expect(
      canvas.queryByRole("option", { name: new RegExp(RegExp.escape(booker.name), "u") }),
    ).toBeNull();
  }}
/>

<Story
  name="Act"
  args={{ owner: { kind: "act", id: actId }, contacts: [manager] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: manager.name })).toHaveAttribute(
      "href",
      `/contacts/${manager.id}`,
    );
    await expect(canvas.getByText(de.inherited.act)).toBeVisible();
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
  name="Invalid"
  args={{ errors: { contactId: "Bitte einen Kontakt wählen" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Kontakt wählen")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: booker.name })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.assign })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: de.remove({ name: booker.name }) }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.contacts })).toBeVisible();
    await expect(
      canvas.getByText(enums.en.contactRole.tech, { selector: "[data-slot=badge]" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.assign })).toBeVisible();
    await expect(canvas.getByText(en.inherited.venue)).toBeVisible();
  }}
/>
