<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { hiddenValue, posted } from "#lib/testing/dom.js";
  import { buildBacklineItem, buildGigTech, buildMember } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import TechSection from "./TechSection.svelte";

  const engineer = buildMember();
  const second = buildMember();
  const silent = buildMember();
  const drums = buildBacklineItem({ name: "Drumset", provider: "venue", note: "ohne Becken" });
  const filled = buildGigTech({
    soundEngineers: [engineer],
    riderSent: true,
    backline: [drums, buildBacklineItem({ name: "Bassamp", provider: "unclear" })],
    techNotes: "Zwei Monitorwege",
  });

  const de = getIntlayer("TechSection", "de");
  const en = getIntlayer("TechSection", "en");

  const { Story } = defineMeta({
    title: "Tech/TechSection",
    component: TechSection,
    args: { tech: buildGigTech(), crew: [engineer], errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.soundEngineerOpen)).toBeVisible();
    await expect(canvas.getByText(new RegExp(`${de.techRider}\\s+${de.open}`))).toBeVisible();
  }}
/>

<Story
  name="Who can, who can't and who hasn't answered"
  args={{
    replies: [
      { ...engineer, answer: "no" },
      { ...second, answer: "yes" },
      { ...silent, answer: null },
    ],
  }}
  play={async ({ canvas }) => {
    const shown = canvas.getAllByRole("term").map((term) => term.textContent.trim());
    await expect(shown).toStrictEqual([de.reply.yes, de.reply.none, de.reply.no]);
    await expect(canvas.getByText(second.name)).toBeVisible();
    await expect(canvas.getByText(silent.name)).toBeVisible();
  }}
/>

<Story
  name="A picked engineer can't after all"
  args={{
    tech: filled,
    replies: [
      { ...engineer, answer: "no" },
      { ...second, answer: "yes" },
    ],
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.reply.no)).toBeVisible();
    await expect(canvas.queryByText(second.name)).toBeNull();
    await expect(canvas.getByText(de.askOthers({ names: engineer.name }))).toBeVisible();
  }}
/>

<Story
  name="All picked engineers can't after all"
  args={{
    tech: { ...filled, soundEngineers: [engineer, second] },
    replies: [
      { ...engineer, answer: "no" },
      { ...second, answer: "no" },
    ],
    editing: true,
  }}
  play={async ({ canvas }) => {
    const names = `${engineer.name} und ${second.name}`;
    await expect(canvas.getByText(de.askOthers({ names }))).toBeVisible();
  }}
/>

<Story
  name="One of two picked engineers can't"
  args={{
    tech: { ...filled, soundEngineers: [engineer, second] },
    replies: [
      { ...engineer, answer: "no" },
      { ...second, answer: "yes" },
    ],
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.reply.no)).toBeVisible();
    await expect(canvas.queryByText(de.askOthers({ names: engineer.name }))).toBeNull();
  }}
/>

<Story
  name="TwoEngineers"
  args={{ tech: { ...filled, soundEngineers: [engineer, second] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(engineer.name)).toBeVisible();
    await expect(canvas.getByText(second.name)).toBeVisible();
    await expect(canvas.queryByText(de.soundEngineerOpen)).toBeNull();
  }}
/>

<Story
  name="Filled"
  args={{ tech: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(engineer.name)).toBeVisible();
    await expect(canvas.getByText(de.soundEngineer)).toBeVisible();
    await expect(canvas.getByText("Drumset")).toBeVisible();
    await expect(canvas.getByText(new RegExp(`${de.techRider}\\s+${de.sent}`))).toBeVisible();
    await expect(canvas.getByText("Zwei Monitorwege")).toBeVisible();
  }}
/>

<Story
  name="HeadlinerBackline"
  args={{
    tech: buildGigTech({
      backline: [buildBacklineItem({ name: "Drumset", provider: "headliner" })],
    }),
  }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(new RegExp(de.backlineProvider.headliner))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: /bearbeiten$/ }));
    await expect(canvas.getByRole("combobox", { name: de.provider })).toHaveValue("headliner");
  }}
/>

<Story
  name="Editing"
  args={{ tech: { ...filled, soundEngineers: [engineer, second] }, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(engineer.name)).toBeVisible();
    await expect(canvas.getByText(second.name)).toBeVisible();
    await expect(posted(canvasElement, "soundEngineers")).toEqual([engineer.id, second.id]);
    await expect(canvas.getByRole("checkbox", { name: de.riderSent })).toBeChecked();
    await expect(canvas.queryByRole("checkbox", { name: /Stageplot|Inputliste/ })).toBeNull();
    const providers = canvas.getAllByRole("combobox", { name: de.provider });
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

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ tech: buildGigTech({ houseEngineer: true, backline: [drums] }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.houseEngineer)).toBeVisible();
    await expect(canvas.getByText(new RegExp(en.backlineProvider.venue))).toBeVisible();
    await expect(canvas.getByText(new RegExp(`${en.techRider}\\s+${en.open}`))).toBeVisible();
  }}
/>

<Story
  name="EnglishEditing"
  globals={{ locale: "en" }}
  args={{ tech: { ...filled, soundEngineers: [] }, editing: true, crew: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: en.riderSent })).toBeChecked();
    await expect(canvas.getAllByRole("combobox", { name: en.provider })).toHaveLength(2);
    await expect(canvas.getByText(en.noCrew)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.addItem })).toBeVisible();
  }}
/>

<Story
  name="HouseEngineerEditing"
  args={{ tech: buildGigTech({ houseEngineer: true }), editing: true }}
  play={async ({ canvasElement }) => {
    await expect(hiddenValue(canvasElement, "houseEngineer")).toBe("on");
  }}
/>

<Story
  name="MaxLengths"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    for (const [name, max] of [[de.techNotes, 5000]] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>
