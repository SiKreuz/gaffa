<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { hiddenValue } from "#lib/testing/dom.js";

  import FollowUpWeeks from "./FollowUpWeeks.svelte";

  const { Story } = defineMeta({ title: "Booking/FollowUpWeeks", component: FollowUpWeeks });

  const de = getIntlayer("FollowUpWeeks", "de");
  const en = getIntlayer("FollowUpWeeks", "en");
</script>

<Story
  name="Picks the weeks"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: de.weeks({ count: 2 }) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: de.weeks({ count: 4 }) }));

    await expect(hiddenValue(canvasElement, "followUpWeeks")).toBe("4");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.weeks({ count: 1 }) })).toBeVisible();
  }}
/>
