<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import CollapseToggle from "./CollapseToggle.svelte";

  const de = getIntlayer("CollapseToggle", "de");
  const en = getIntlayer("CollapseToggle", "en");

  const title = faker.lorem.word();

  const { Story } = defineMeta({
    title: "Components/CollapseToggle",
    component: CollapseToggle,
    args: { title, controls: "timetable-body" },
  });
</script>

<Story
  name="Toggling"
  play={async ({ canvas, userEvent }) => {
    const collapse = canvas.getByRole("button", { name: de.collapseTitle({ title }) });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await expect(collapse).toHaveAttribute("aria-controls", "timetable-body");
    await userEvent.click(collapse);
    await expect(canvas.getByRole("button", { name: de.expandTitle({ title }) })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ collapsed: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.expandTitle({ title }) })).toBeVisible();
  }}
/>
