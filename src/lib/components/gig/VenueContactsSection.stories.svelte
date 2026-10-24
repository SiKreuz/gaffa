<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { asRole, gigContact, gigDetail, venue as venueFixture } from "#lib/testing/fixtures.js";

  import VenueContactsSection from "./VenueContactsSection.svelte";

  const venue = venueFixture({ stage: "6 × 4 m" });
  const booker = gigContact({ role: "Booker" });
  const other = gigContact();
  const filled = gigDetail({ venueId: venue.id, venue, contacts: [booker] });
  const contacts = [booker, other].map(({ contact }) => contact);

  const { Story } = defineMeta({
    title: "Gig/VenueContactsSection",
    component: VenueContactsSection,
    args: { gig: filled, contacts, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: venue.name })).toBeVisible();
    await expect(canvas.getByText("6 × 4 m")).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.contact.name })).toBeVisible();
    await expect(canvas.getByText("Booker")).toBeVisible();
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
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
  }}
/>
