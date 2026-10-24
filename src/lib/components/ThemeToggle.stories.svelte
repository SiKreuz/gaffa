<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import ThemeToggle from "./ThemeToggle.svelte";

  const { Story } = defineMeta({ title: "Components/ThemeToggle", component: ThemeToggle });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const root = document.documentElement;
    const toggle = canvas.getByRole("button", { name: "Hell/Dunkel umschalten" });
    await expect(root).toHaveAttribute("data-theme", "light");
    await userEvent.click(toggle);
    await expect(root).toHaveAttribute("data-theme", "dark");
    await userEvent.click(toggle);
    await expect(root).toHaveAttribute("data-theme", "light");
  }}
/>
