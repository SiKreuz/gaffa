<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import DecisionFooter from "./DecisionFooter.svelte";

  const de = getIntlayer("DecisionFooter", "de");
  const en = getIntlayer("DecisionFooter", "en");
  const close = getIntlayer("CloseGigButton", "de");

  const { Story } = defineMeta({ title: "Gig/DecisionFooter", component: DecisionFooter });
</script>

<Story
  name="Pending"
  play={async ({ canvas }) => {
    const confirm = canvas.getByRole("button", { name: de.confirm });
    await expect(confirm.closest("form")).toHaveAttribute("action", "?/confirm");
    await expect(canvas.getByRole("button", { name: close.decline.trigger })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.confirm })).toBeVisible();
  }}
/>
