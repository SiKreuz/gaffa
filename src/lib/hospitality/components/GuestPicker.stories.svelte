<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";

  import GuestPicker from "./GuestPicker.svelte";

  const [here, elsewhere, unplaced] = [buildMember(), buildMember(), buildMember()];
  const otherSpot = "WG";

  const de = getIntlayer("GuestPicker", "de");
  const en = getIntlayer("GuestPicker", "en");

  const { Story } = defineMeta({
    title: "Hospitality/GuestPicker",
    component: GuestPicker,
    args: {
      candidates: [here, elsewhere, unplaced],
      guestIds: [here.id],
      elsewhere: { [elsewhere.id]: otherSpot },
      ontoggle: fn(),
    },
  });
</script>

<Story
  name="Default"
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: de.label })).toBeVisible();
    await expect(canvas.getByRole("button", { name: here.name })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      canvas.getByRole("button", { name: `${elsewhere.name} ${otherSpot}` }),
    ).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(canvas.getByRole("button", { name: `${unplaced.name} ${de.unplaced}` }));
    await expect(args.ontoggle).toHaveBeenCalledWith(unplaced.id);
  }}
/>

<Story
  name="NobodyComing"
  args={{ candidates: [], guestIds: [], elsewhere: {} }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.nobody)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.label })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: `${unplaced.name} ${en.unplaced}` }),
    ).toBeVisible();
  }}
/>
