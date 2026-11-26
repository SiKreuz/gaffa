<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";
  import { assert } from "vitest";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildSupportAct } from "#lib/testing/gigFixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import LineupSection from "./LineupSection.svelte";

  const act = buildSupportAct({ sharesBackline: true });
  const headliner = buildAct();
  const bandName = "myband";
  const known = [buildAct({ name: "Glasgarten" }), buildAct({ name: "Nachtfalter" })];

  const de = getIntlayer("LineupSection", "de");
  const { validation } = getIntlayer("messages", "de");
  const en = getIntlayer("LineupSection", "en");
  const picker = getIntlayer("ActPicker", "de");

  const { Story } = defineMeta({
    title: "Gig/LineupSection",
    component: LineupSection,
    args: { lineup: [act], errors: {} },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: act.name })).toHaveAttribute(
      "href",
      `/acts/${act.actId}`,
    );
    await expect(canvas.getByText(de.sharesBackline)).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: String(de.linkTo({ name: act.name })) }),
    ).toHaveAttribute("href", act.link);
  }}
/>

<Story
  name="Support"
  args={{ headliner, bandName, showTime: "21:00" }}
  play={async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem");
    await expect(rows[0]).toHaveTextContent(headliner.name);
    await expect(rows[0]).toHaveTextContent(de.headliner);
    await expect(canvas.getByRole("link", { name: headliner.name })).toHaveAttribute(
      "href",
      `/acts/${headliner.id}`,
    );
    await expect(rows[1]).toHaveTextContent(`21:00 ${bandName} ${de.us}`);
    await expect(rows[2]).toHaveTextContent(act.name);
  }}
/>

<Story
  name="SupportWithoutTimes"
  args={{ headliner, bandName, lineup: [] }}
  play={async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem");
    await expect(rows).toHaveLength(2);
    await expect(rows[1]).toHaveTextContent(`– ${bandName} ${de.us}`);
  }}
/>

<Story
  name="SupportCrew"
  args={{ headliner, bandName }}
  parameters={asRole("crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(headliner.name)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: headliner.name })).toBeNull();
    await expect(canvas.getByText(act.name)).toBeVisible();
    await expect(canvas.queryByRole("link", { name: act.name })).toBeNull();
  }}
/>

<Story
  name="KnownActs"
  args={{ lineup: [], editing: true, acts: known }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.addAct }));
    await userEvent.click(canvas.getByRole("button", { name: `${de.band} ${picker.placeholder}` }));
    const options = canvas.getAllByRole("option").map((option) => option.textContent.trim());
    await expect(options).toStrictEqual(known.map((band) => `${band.name} ${band.city}`));
  }}
/>

<Story
  name="Editing"
  args={{ lineup: [], editing: true, acts: known }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const [, nachtfalter] = known;
    assert(nachtfalter);
    await userEvent.click(canvas.getByRole("button", { name: de.addAct }));
    await userEvent.click(canvas.getByRole("button", { name: `${de.band} ${picker.placeholder}` }));
    await userEvent.click(canvas.getByRole("option", { name: new RegExp(nachtfalter.name, "u") }));
    await userEvent.click(canvas.getByRole("checkbox", { name: de.sharesBacklineWithUs }));
    await expect(posted(canvasElement, "acts")).toEqual([
      { actId: nachtfalter.id, stageTime: "", sharesBackline: true },
    ]);
  }}
/>

<Story
  name="Invalid"
  args={{ editing: true, errors: { acts: validation.actRequired } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.actRequired)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
    await expect(canvas.getByRole("link", { name: act.name })).toHaveAttribute(
      "href",
      `/acts/${act.actId}`,
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(en.sharesBackline)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `Edit ${en.title}` }));
    await expect(
      canvas.getByRole("button", { name: new RegExp(`^${en.band} ${act.name}`, "u") }),
    ).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: en.sharesBacklineWithUs })).toBeChecked();
    await expect(canvas.getByRole("button", { name: en.addAct })).toBeVisible();
  }}
/>

<Story
  name="SupportEnglish"
  globals={{ locale: "en" }}
  args={{ headliner, bandName, showTime: "21:00" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.headliner)).toBeVisible();
    await expect(canvas.getByText(en.us)).toBeVisible();
  }}
/>
