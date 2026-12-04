<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import ChecklistProgress from "./ChecklistProgress.svelte";

  const label = faker.lorem.word();

  const { Story } = defineMeta({
    title: "Checklist/ChecklistProgress",
    component: ChecklistProgress,
    args: { done: 3, total: 12, label },
  });
</script>

<Story
  name="Partly done"
  play={async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: label });
    await expect(bar).toHaveAttribute("aria-valuenow", "3");
    await expect(bar).toHaveAttribute("aria-valuemax", "12");
  }}
/>

<Story
  name="Empty"
  args={{ done: 0, total: 0 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: label })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  }}
/>
