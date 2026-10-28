<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, waitFor } from "storybook/test";

  import ThemeToggle from "./ThemeToggle.svelte";

  const { Story } = defineMeta({ title: "Components/ThemeToggle", component: ThemeToggle });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const root = document.documentElement;
    const system = canvas.getByRole("button", { name: "System" });
    const light = canvas.getByRole("button", { name: "Hell" });
    const dark = canvas.getByRole("button", { name: "Dunkel" });
    await expect(canvas.getByRole("group", { name: "Darstellung" })).toBeVisible();
    await waitFor(() => expect(light).toHaveAttribute("aria-pressed", "true"));

    await userEvent.click(dark);
    await expect(root).toHaveAttribute("data-theme", "dark");
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    await expect(light).toHaveAttribute("aria-pressed", "false");
    await expect(localStorage.getItem("theme")).toBe("dark");

    await userEvent.click(system);
    await expect(root).not.toHaveAttribute("data-theme");
    await expect(system).toHaveAttribute("aria-pressed", "true");
    await expect(localStorage.getItem("theme")).toBeNull();

    await userEvent.click(light);
    await expect(root).toHaveAttribute("data-theme", "light");
  }}
/>

<Story
  name="OnSidebar"
  asChild
  play={async ({ canvas, userEvent }) => {
    const dark = canvas.getByRole("button", { name: "Dunkel" });
    await userEvent.click(dark);
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Hell" }));
  }}
>
  <div class="w-56 bg-side p-3">
    <ThemeToggle compact tone="side" />
  </div>
</Story>

<Story
  name="Compact"
  args={{ compact: true }}
  play={async ({ canvas, userEvent }) => {
    const dark = canvas.getByRole("button", { name: "Dunkel" });
    await userEvent.click(dark);
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Hell" }));
  }}
/>
