<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import NewGigStagePicker from "./NewGigStagePicker.svelte";

  const de = getIntlayer("NewGigStagePicker", "de");
  const en = getIntlayer("NewGigStagePicker", "en");

  const { Story } = defineMeta({
    title: "Gig/NewGigStagePicker",
    component: NewGigStagePicker,
    args: { stage: "pending", onchange: fn() },
  });
</script>

<Story
  name="Picks a stage"
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("radio", { name: de.stage.pending })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: de.stage.confirmed }));

    await expect(args.onchange).toHaveBeenCalledWith("confirmed");
    await expect(
      canvas.getByRole("radio", { name: de.stage.confirmed }),
    ).toHaveAccessibleDescription(de.description.confirmed);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: en.legend })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: en.stage.requested })).toBeVisible();
  }}
/>
