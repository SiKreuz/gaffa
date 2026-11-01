<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildBacklineItem, buildGigTech, buildSoundEngineer } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TechSection from "./TechSection.svelte";

  const engineer = buildSoundEngineer();
  const filled = buildGigTech({
    soundEngineer: engineer,
    riderSent: true,
    backline: [
      buildBacklineItem({ name: "Drumset", provider: "venue", note: "ohne Becken" }),
      buildBacklineItem({ name: "Bassamp", provider: "unclear" }),
    ],
    techNotes: "Zwei Monitorwege",
  });

  const { Story } = defineMeta({
    title: "Tech/TechSection",
    component: TechSection,
    args: { tech: buildGigTech(), soundEngineers: [engineer], errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Tontechnik offen")).toBeVisible();
    await expect(canvas.getByText(/Techrider\s+offen/)).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ tech: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(engineer.name)).toBeVisible();
    await expect(canvas.getByText("Drumset")).toBeVisible();
    await expect(canvas.getByText(/Techrider\s+verschickt/)).toBeVisible();
    await expect(canvas.getByText("Zwei Monitorwege")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ tech: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("combobox", { name: "Tontechnik (FOH)" })).toHaveValue(
      engineer.id,
    );
    await expect(canvas.getByRole("checkbox", { name: "Techrider verschickt" })).toBeChecked();
    await expect(canvas.queryByRole("checkbox", { name: /Stageplot|Inputliste/ })).toBeNull();
    const providers = canvas.getAllByRole("combobox", { name: "Wer stellt" });
    const bass = providers.at(-1);
    if (bass) await userEvent.selectOptions(bass, "band");
    await expect(posted(canvasElement, "backline")).toMatchObject([
      { name: "Drumset", provider: "venue", note: "ohne Becken" },
      { name: "Bassamp", provider: "band" },
    ]);
  }}
/>

<Story
  name="Viewer"
  args={{ tech: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
