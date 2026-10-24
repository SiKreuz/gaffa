<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { asRole, backlineItem, gigDetail, soundEngineer } from "#lib/testing/fixtures.js";

  import TechSection from "./TechSection.svelte";

  const engineer = soundEngineer();
  const filled = gigDetail({
    soundEngineerId: engineer.id,
    soundEngineer: engineer,
    riderSent: 1,
    backline: [
      backlineItem({ name: "Drumset", provider: "venue", note: "ohne Becken" }),
      backlineItem({ name: "Bassamp", provider: "unklar" }),
    ],
    techNotes: "Zwei Monitorwege",
  });

  const { Story } = defineMeta({
    title: "Gig/TechSection",
    component: TechSection,
    args: { gig: gigDetail(), soundEngineers: [engineer], errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Tontechnik offen")).toBeVisible();
    await expect(canvas.getByText(/Tech Rider\s+offen/)).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ gig: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(engineer.name)).toBeVisible();
    await expect(canvas.getByText("Drumset")).toBeVisible();
    await expect(canvas.getByText(/Tech Rider\s+verschickt/)).toBeVisible();
    await expect(canvas.getByText("Zwei Monitorwege")).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ gig: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("combobox", { name: "Tontechnik (FOH)" })).toHaveValue(
      engineer.id,
    );
    const providers = canvas.getAllByRole("combobox", { name: "Wer stellt" });
    const bass = providers.at(-1);
    if (bass) await userEvent.selectOptions(bass, "wir");
    await expect(posted(canvasElement, "backline")).toMatchObject([
      { name: "Drumset", provider: "venue", note: "ohne Becken" },
      { name: "Bassamp", provider: "wir" },
    ]);
  }}
/>

<Story
  name="Viewer"
  args={{ gig: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Bearbeiten" })).toBeNull();
  }}
/>
