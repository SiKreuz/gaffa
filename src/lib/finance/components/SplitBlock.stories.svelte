<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildPerson } from "#lib/testing/financeFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import SplitBlock from "./SplitBlock.svelte";

  const de = getIntlayer("SplitBlock", "de");
  const en = getIntlayer("SplitBlock", "en");
  const dialog = getIntlayer("SettleDialog", "de");
  const dialogEn = getIntlayer("SettleDialog", "en");

  const simon = buildPerson();
  const mara = buildPerson();
  const members = [simon, buildPerson(), buildPerson(), mara];
  const tobi = buildPerson();
  const everyone = [...members.map((member) => member.id), tobi.id];
  const rule = { cutPercent: 10, minimum: 150 };
  const kabelsalat = {
    id: fakeId("gig"),
    label: "",
    engineers: [{ id: tobi.id, share: null }],
    played: everyone,
  };
  const tour = ["Dresden", "Erfurt", "Jena"].map((label, index) => ({
    id: fakeId("gig"),
    label,
    engineers: [{ id: tobi.id, share: null }],
    played: index === 1 ? everyone.filter((id) => id !== mara.id) : everyone,
  }));

  const { Story } = defineMeta({
    title: "Finance/SplitBlock",
    component: SplitBlock,
    args: {
      profit: 836.3,
      rule,
      gigs: [kabelsalat],
      members,
      people: [...members, tobi],
    },
  });
</script>

<Story
  name="Preview"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(/^836,30\s€$/u)).toBeVisible();
    await expect(canvas.getByText(/^83,65\s€$/u)).toBeVisible();
    await expect(canvas.getByText(/^752,65\s€$/u)).toBeVisible();
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(shares.getAllByText(/^150,53\s€$/u)).toHaveLength(5);
    await expect(shares.getByText(tobi.name)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.settle })).toBeVisible();
  }}
/>

<Story
  name="Adjusted"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    await userEvent.click(settle.getByRole("checkbox", { name: mara.name }));

    await expect(
      settle.getByText(/^4 Personen zu je 188,16\s€ · Bandanteil 83,66\s€$/u),
    ).toBeVisible();
    await expect(posted(canvasElement, "played")).toStrictEqual([
      { gigId: kabelsalat.id, userIds: everyone.filter((id) => id !== mara.id) },
    ]);
    await expect(settle.getByRole("button", { name: dialog.settle })).toBeVisible();
  }}
/>

<Story
  name="Engineer before the cut"
  args={{ profit: 1000, rule: { ...rule, engineerFirst: true } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(/^80,00\s€$/u)).toBeVisible();
    await expect(canvas.getByText("Bandanteil 10 % nach Tontechnik")).toBeVisible();
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(shares.getAllByText(/^180,00\s€$/u)).toHaveLength(4);
    await expect(shares.getByText(/^200,00\s€$/u)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    const order = settle.getByRole("switch", { name: dialog.engineerFirst });
    await expect(order).toBeChecked();
    await userEvent.click(settle.getByText(dialog.engineerFirst));

    await expect(
      settle.getByText(/^5 Personen zu je 180,00\s€ · Bandanteil 100,00\s€$/u),
    ).toBeVisible();
  }}
/>

<Story
  name="Kept in the band"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    await userEvent.click(settle.getByText(dialog.keep));

    await expect(settle.getByText(/^Tontechnik 150,53\s€ · Bandkonto 685,77\s€$/u)).toBeVisible();
    await userEvent.click(settle.getByRole("button", { name: dialog.cancel }));
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    await expect(
      within(canvas.getByRole("dialog")).getByRole("switch", { name: dialog.keep }),
    ).not.toBeChecked();
  }}
/>

<Story
  name="Kept in the band with a fixed engineer share"
  args={{ gigs: [{ ...kabelsalat, engineers: [{ id: tobi.id, share: 120 }] }] }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    await userEvent.click(settle.getByText(dialog.keep));

    await expect(settle.getByText(/^Tontechnik 120,00\s€ · Bandkonto 716,30\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Cancelled"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    await userEvent.click(settle.getByRole("checkbox", { name: mara.name }));
    await userEvent.click(settle.getByRole("button", { name: dialog.cancel }));

    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(shares.getAllByText(/^150,53\s€$/u)).toHaveLength(5);
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    await expect(
      within(canvas.getByRole("dialog")).getByRole("checkbox", { name: mara.name }),
    ).toBeChecked();
  }}
/>

<Story
  name="Shortfall"
  args={{ profit: 100 }}
  play={async ({ canvas, userEvent }) => {
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(shares.getByText(/^150,00\s€$/u)).toBeVisible();
    await expect(shares.getAllByText(/^0,00\s€$/u)).toHaveLength(4);
    await expect(canvas.getByText(/60,00\s€/u)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.settle }));

    const settle = within(canvas.getByRole("dialog"));
    await expect(settle.getByText(String(de.shortfall({ amount: "60,00 €" })))).toBeVisible();
  }}
/>

<Story
  name="Tour"
  args={{ profit: 1000, gigs: tour, scope: "tour" }}
  play={async ({ canvas, userEvent }) => {
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(canvas.getByText(/^100,03\s€$/u)).toBeVisible();
    await expect(shares.getByText(/^450,00\s€$/u)).toBeVisible();
    await expect(shares.getByText(/^81,81\s€$/u)).toBeVisible();
    await expect(shares.getByText("2 von 3 Gigs")).toBeVisible();
    await expect(shares.getByText(/3 × 150,00\s€/u)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    const settle = within(canvas.getByRole("dialog"));
    await expect(settle.getByRole("group", { name: "Erfurt" })).toBeVisible();
    await expect(
      within(settle.getByRole("group", { name: "Erfurt" })).getByRole("checkbox", {
        name: mara.name,
      }),
    ).not.toBeChecked();
  }}
/>

<Story
  name="FixedEngineerShare"
  args={{ gigs: [{ ...kabelsalat, engineers: [{ id: tobi.id, share: 120 }] }] }}
  play={async ({ canvas }) => {
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(shares.getByText(/^Tontechnik · festgelegt 120,00\s€$/u)).toBeVisible();
    await expect(shares.getByText(/^120,00\s€$/u)).toBeVisible();
    await expect(shares.getAllByText(/^158,16\s€$/u)).toHaveLength(4);
  }}
/>

<Story
  name="TourWithAFixedGig"
  args={{
    profit: 1000,
    gigs: tour.map((gig, index) =>
      index === 0 ? { ...gig, engineers: [{ id: tobi.id, share: 120 }] } : gig,
    ),
    scope: "tour",
  }}
  play={async ({ canvas }) => {
    const shares = within(canvas.getByRole("list", { name: de.shares }));
    await expect(
      shares.getByText(/^Tontechnik · Mindestgage 2 × 150,00\s€ · festgelegt 120,00\s€$/u),
    ).toBeVisible();
    await expect(shares.getByText(/^420,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(simon.name)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.settle })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(/^€836\.30$/u)).toBeVisible();
  }}
/>

<Story
  name="English, engineer before the cut"
  globals={{ locale: "en" }}
  args={{ rule: { ...rule, engineerFirst: true } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Band cut 10 % after sound engineers")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: en.settle }));
    await expect(
      within(canvas.getByRole("dialog")).getByRole("switch", { name: dialogEn.engineerFirst }),
    ).toBeChecked();
  }}
/>
