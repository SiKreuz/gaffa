<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildSupportAct } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import LineupSection from "./LineupSection.svelte";

  const act = buildSupportAct({ sharesBackline: true });

  const de = getIntlayer("LineupSection", "de");
  const en = getIntlayer("LineupSection", "en");

  const { Story } = defineMeta({
    title: "Gig/LineupSection",
    component: LineupSection,
    args: { lineup: [act], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(act.name)).toBeVisible();
    await expect(canvas.getByText(de.sharesBackline)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.link })).toHaveAttribute("href", act.link);
  }}
/>

<Story
  name="Editing"
  args={{ lineup: [], editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addAct }));
    await userEvent.type(canvas.getByRole("textbox", { name: de.name }), "Die Vorband");
    await userEvent.click(canvas.getByRole("checkbox", { name: de.sharesBacklineWithUs }));
    await expect(posted(canvasElement, "acts")).toEqual([
      { name: "Die Vorband", link: "", contact: "", stageTime: "", sharesBackline: true },
    ]);
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(en.sharesBackline)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `Edit ${en.title}` }));
    await expect(canvas.getByRole("textbox", { name: en.contact })).toHaveValue(act.contact);
    await expect(canvas.getByRole("checkbox", { name: en.sharesBacklineWithUs })).toBeChecked();
    await expect(canvas.getByRole("button", { name: en.addAct })).toBeVisible();
  }}
/>
