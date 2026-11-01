<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildGigAccommodation } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import AccommodationSection from "./AccommodationSection.svelte";

  const filled = buildGigAccommodation({
    accommodationType: "guesthouse",
    accommodationName: "Pension Lindenhof",
    accommodationAddress: "Lindenweg 3, Jena",
    beds: 5,
    checkIn: "14:00",
    breakfast: true,
    accommodationPaid: true,
  });

  const { Story } = defineMeta({
    title: "Hospitality/AccommodationSection",
    component: AccommodationSection,
    args: { accommodation: filled, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Pension Lindenhof")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Lindenweg 3, Jena" })).toHaveAttribute(
      "href",
      expect.stringContaining("Lindenweg%203%2C%20Jena"),
    );
    await expect(canvas.getByText("mit Frühstück · zahlt Veranstalter")).toBeVisible();
  }}
/>

<Story
  name="EditingNew"
  args={{ accommodation: buildGigAccommodation(), editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Art" })).toHaveValue("");
    await expect(canvas.getByRole("option", { name: "Nicht nötig" })).toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Schlafplätze" })).toHaveValue("");
  }}
/>

<Story
  name="NotNeeded"
  args={{ accommodation: buildGigAccommodation({ accommodationType: "none" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nicht nötig")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
