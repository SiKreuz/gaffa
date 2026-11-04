<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildGigBasics, buildVenue } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import BasicsForm from "./BasicsForm.svelte";

  const venue = buildVenue();
  const basics = buildGigBasics({ venueId: venue.id, status: "option" });

  const de = getIntlayer("BasicsForm", "de");
  const en = getIntlayer("BasicsForm", "en");
  const { validation } = getIntlayer("messages", "de");
  const common = getIntlayer("common", "de");

  const { Story } = defineMeta({
    title: "Gig/BasicsForm",
    component: BasicsForm,
    args: { basics, venues: [venue], tours: [], errors: {}, onclose: fn() },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toHaveValue(basics.title);
    await expect(canvas.getByRole("combobox", { name: de.venue })).toHaveValue(venue.id);
    await expect(canvas.getByRole("combobox", { name: de.status })).toHaveValue("option");
  }}
/>

<Story
  name="SaveCloses"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: common.save }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { title: validation.titleRequired } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.titleRequired)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: de.deleteGig })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.title })).toHaveValue(basics.title);
    await expect(canvas.getByRole("option", { name: en.gigStatus.option })).toBeInTheDocument();
    await expect(canvas.getByRole("option", { name: en.gigType[basics.type] })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: en.deleteGig })).toBeVisible();
  }}
/>
