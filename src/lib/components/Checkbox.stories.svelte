<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import Checkbox from "./Checkbox.svelte";

  const { Story } = defineMeta({
    title: "Components/Checkbox",
    component: Checkbox,
    args: { name: "riderSent", label: "Tech Rider geschickt" },
  });
</script>

<Story
  name="Unchecked"
  play={async ({ canvas, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: "Tech Rider geschickt" });
    await expect(box).not.toBeChecked();
    await userEvent.click(canvas.getByText("Tech Rider geschickt"));
    await expect(box).toBeChecked();
  }}
/>

<Story
  name="Checked"
  args={{ checked: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "Tech Rider geschickt" })).toBeChecked();
  }}
/>
