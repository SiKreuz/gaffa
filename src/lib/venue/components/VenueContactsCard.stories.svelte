<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildContact } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import VenueContactsCard from "./VenueContactsCard.svelte";

  const venueId = "0195f0a4-7b3c-7d2e-9f10-2a3b4c5d6e7f";
  const booker = buildContact({ venueId, roles: ["Booker", "Technik"] });

  const { Story } = defineMeta({
    title: "Venue/VenueContactsCard",
    component: VenueContactsCard,
    args: { venueId, contacts: [booker], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Kontakte" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: booker.name })).toHaveAttribute(
      "href",
      `/venues/${venueId}/contacts/${booker.id}`,
    );
    await expect(canvas.getByText("Booker")).toBeVisible();
    await expect(canvas.getByText("Technik")).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${booker.name} anrufen` })).toBeVisible();
    await expect(
      canvas.getByText("Gigs bei dieser Venue übernehmen die Kontakte mit ihren Rollen."),
    ).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Noch keine Kontakte für diese Venue.")).toBeVisible();
  }}
/>

<Story
  name="Creating"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Neuer Kontakt" }));

    const name = canvas.getByRole("textbox", { name: "Name" });
    await expect(name).toBeVisible();
    await expect(name.closest("form")).toHaveAttribute("action", "?/createContact");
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
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: booker.name })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Neuer Kontakt" })).toBeNull();
  }}
/>
