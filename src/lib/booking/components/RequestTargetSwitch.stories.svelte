<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { hiddenValue } from "#lib/testing/dom.js";

  import RequestTargetSwitch from "./RequestTargetSwitch.svelte";

  const { Story } = defineMeta({
    title: "Booking/RequestTargetSwitch",
    component: RequestTargetSwitch,
  });

  const de = getIntlayer("RequestTargetSwitch", "de");
  const en = getIntlayer("RequestTargetSwitch", "en");
</script>

<Story
  name="Switches the target"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(hiddenValue(canvasElement, "to")).toBe("venue");
    await userEvent.click(canvas.getByRole("button", { name: de.target.festival }));

    await expect(canvas.getByRole("button", { name: de.target.festival })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(hiddenValue(canvasElement, "to")).toBe("festival");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.target.act })).toBeVisible();
  }}
/>
