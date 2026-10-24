<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { venue as venueFixture } from "#lib/testing/fixtures.js";

  import VenueFields from "./VenueFields.svelte";

  const venue = venueFixture();

  const { Story } = defineMeta({ title: "Components/VenueFields", component: VenueFields });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue("");
  }}
/>

<Story
  name="Filled"
  args={{ venue }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue(venue.name);
    await expect(canvas.getByRole("textbox", { name: "Kapazität" })).toHaveValue(
      String(venue.capacity),
    );
  }}
/>

<Story
  name="Invalid"
  args={{ values: { capacity: "viele" }, errors: { capacity: "Bitte eine Zahl angeben" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Kapazität" })).toHaveValue("viele");
    await expect(canvas.getByText("Bitte eine Zahl angeben")).toBeVisible();
  }}
/>
