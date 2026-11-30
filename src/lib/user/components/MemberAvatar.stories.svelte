<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";

  import MemberAvatar from "./MemberAvatar.svelte";

  const { Story } = defineMeta({ title: "User/MemberAvatar", component: MemberAvatar });
</script>

<Story
  name="Initials"
  args={{ member: buildMember({ name: "Lena Vogt" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("LV")).toBeVisible();
    await expect(canvasElement.querySelector("img")).toBeNull();
  }}
/>

<Story
  name="Email fallback"
  args={{ member: { ...buildMember({ name: "" }), email: "mia@example.com" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("M")).toBeVisible();
  }}
/>
