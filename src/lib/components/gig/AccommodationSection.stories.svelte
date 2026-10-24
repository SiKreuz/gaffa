<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { asRole, gigDetail } from "#lib/testing/fixtures.js";

  import AccommodationSection from "./AccommodationSection.svelte";

  const filled = gigDetail({
    accommodationType: "pension",
    accommodationName: "Pension Lindenhof",
    accommodationAddress: "Lindenweg 3, Jena",
    beds: 5,
    checkIn: "14:00",
    breakfast: 1,
    accommodationPaid: 1,
  });

  const { Story } = defineMeta({
    title: "Gig/AccommodationSection",
    component: AccommodationSection,
    args: { gig: filled, errors: {} },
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
  args={{ gig: gigDetail(), editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Art" })).toHaveValue("hotel");
    await expect(canvas.getByRole("textbox", { name: "Schlafplätze" })).toHaveValue("");
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
  }}
/>
