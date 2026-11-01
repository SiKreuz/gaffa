<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildContact, buildGigContact, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import VenueContactsSection from "./VenueContactsSection.svelte";

  const venue = buildVenue({ stage: "6 × 4 m" });
  const booker = buildGigContact({ roles: ["Booker", "Technik"] });
  const other = buildGigContact({ contact: buildContact({ roles: ["Veranstalter"] }) });
  const contacts = [booker, other].map(({ contact }) => contact);

  const { Story } = defineMeta({
    title: "Gig/VenueContactsSection",
    component: VenueContactsSection,
    args: { venue, linked: [booker], contacts, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: venue.name })).toBeVisible();
    await expect(canvas.getByText("6 × 4 m")).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.contact.name })).toBeVisible();
    await expect(canvas.getByText("Booker")).toBeVisible();
    await expect(canvas.getByText("Technik")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Kontakt entfernen" })).toBeVisible();
    const picker = canvas.getByRole("combobox", { name: "Kontakt" });
    await expect(picker).toHaveTextContent(other.contact.name);
    await expect(picker).not.toHaveTextContent(booker.contact.name);
  }}
/>

<Story
  name="Editing roles"
  args={{ editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Technik entfernen" }));

    const rolesForm = canvas.getByRole("button", { name: "Rollen speichern" }).closest("form");
    await expect(rolesForm).toHaveAttribute("action", "?/linkContact");
    await expect(posted(canvasElement, "roles")).toStrictEqual(["Booker"]);
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>

<Story
  name="Prefills the roles of the picked contact"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "Kontakt" }),
      other.contact.id,
    );

    const linkForm = canvas.getByRole("button", { name: "Verknüpfen" }).closest("form");
    await expect(linkForm).toHaveFormValues({ roles: JSON.stringify(["Veranstalter"]) });
  }}
/>

<Story
  name="Without venue"
  args={{ editing: true, venue: null, linked: [], contacts: [] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText("Wähle zuerst eine Venue, dann kannst du ihre Kontakte verknüpfen."),
    ).toBeVisible();
    await expect(canvas.queryByRole("combobox", { name: "Kontakt" })).toBeNull();
  }}
/>

<Story
  name="Points new contacts to the venue"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Bei der Venue anlegen" })).toHaveAttribute(
      "href",
      `/venues/${venue.id}`,
    );
  }}
/>
