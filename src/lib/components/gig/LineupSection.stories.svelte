<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { asRole, gigDetail, supportAct } from "#lib/testing/fixtures.js";

  import LineupSection from "./LineupSection.svelte";

  const act = supportAct({ sharesBackline: 1 });
  const filled = gigDetail({ supportActs: [act] });

  const { Story } = defineMeta({
    title: "Gig/LineupSection",
    component: LineupSection,
    args: { gig: filled, errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(act.name)).toBeVisible();
    await expect(canvas.getByText("teilt Backline")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Link" })).toHaveAttribute("href", act.link);
  }}
/>

<Story
  name="Editing"
  args={{ gig: gigDetail(), editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Support Act hinzufügen" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Name" }), "Die Vorband");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Teilt Backline mit uns" }));
    await expect(posted(canvasElement, "acts")).toEqual([
      { name: "Die Vorband", link: "", contact: "", stageTime: "", sharesBackline: 1 },
    ]);
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
  }}
/>
