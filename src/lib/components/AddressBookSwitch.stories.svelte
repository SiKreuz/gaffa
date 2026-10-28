<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { atPath } from "#lib/testing/fixtures.js";

  import AddressBookSwitch from "./AddressBookSwitch.svelte";

  const { Story } = defineMeta({
    title: "Components/AddressBookSwitch",
    component: AddressBookSwitch,
  });
</script>

<Story
  name="Contacts"
  parameters={atPath("/contacts", "editor")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Adressbuch" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Kontakte" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Venues" })).not.toHaveAttribute("aria-current");
  }}
/>
