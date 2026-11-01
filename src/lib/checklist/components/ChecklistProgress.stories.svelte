<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import ChecklistProgress from "./ChecklistProgress.svelte";

  const { Story } = defineMeta({
    title: "Checklist/ChecklistProgress",
    component: ChecklistProgress,
    args: { done: 3, total: 12, label: "Checkliste" },
  });
</script>

<Story
  name="Partly done"
  play={async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Checkliste" });
    await expect(bar).toHaveAttribute("aria-valuenow", "3");
    await expect(bar).toHaveAttribute("aria-valuemax", "12");
  }}
/>

<Story
  name="Empty"
  args={{ done: 0, total: 0 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Checkliste" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  }}
/>
