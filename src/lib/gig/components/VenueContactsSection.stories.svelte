<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildGigContact, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import VenueContactsSection from "./VenueContactsSection.svelte";

  const venue = buildVenue({ stage: "6 × 4 m" });
  const booker = buildGigContact({ role: "Booker" });
  const other = buildGigContact();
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
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
