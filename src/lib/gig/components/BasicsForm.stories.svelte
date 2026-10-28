<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, fn } from "storybook/test";

  import { buildGigBasics, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import BasicsForm from "./BasicsForm.svelte";

  const venue = buildVenue();
  const basics = buildGigBasics({ venueId: venue.id, status: "option" });

  const { Story } = defineMeta({
    title: "Gig/BasicsForm",
    component: BasicsForm,
    args: { basics, venues: [venue], tours: [], errors: {}, onclose: fn() },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name / Event" })).toHaveValue(basics.title);
    await expect(canvas.getByRole("combobox", { name: "Venue" })).toHaveValue(venue.id);
    await expect(canvas.getByRole("combobox", { name: "Status" })).toHaveValue("option");
  }}
/>

<Story
  name="SaveCloses"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Speichern" }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { title: "Bitte einen Namen angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Bitte einen Namen angeben")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name / Event" })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: "Gig löschen" })).toBeNull();
  }}
/>
