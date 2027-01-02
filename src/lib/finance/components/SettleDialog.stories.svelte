<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import { buildPerson } from "#lib/testing/financeFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import SettleDialog from "./SettleDialog.svelte";

  const de = getIntlayer("SettleDialog", "de");
  const en = getIntlayer("SettleDialog", "en");
  const messages = getIntlayer("messages", "de").errors;

  const [lena, mara] = [buildPerson(), buildPerson()];
  const tobi = buildPerson();
  const kai = buildPerson();
  const gig = {
    id: fakeId("gig"),
    label: "",
    engineers: [{ id: tobi.id, share: null }],
    played: [lena.id, tobi.id],
  };
  const summary = { cut: 83.65, amounts: [150.53, 150.53], shortfall: 0 };

  const { Story } = defineMeta({
    title: "Finance/SettleDialog",
    component: SettleDialog,
    args: {
      open: true,
      scope: "gig",
      gigs: [gig],
      members: [lena, mara],
      people: [lena, mara, tobi],
      summary,
      onchange: fn(),
    },
  });
</script>

<Story
  name="Who played"
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await expect(dialog.getByRole("checkbox", { name: lena.name })).toBeChecked();
    await expect(dialog.getByRole("checkbox", { name: mara.name })).not.toBeChecked();
    await expect(dialog.getByRole("checkbox", { name: `${tobi.name} (Tontechnik)` })).toBeChecked();
    await expect(
      dialog.getByText(/^2 Personen zu je 150,53\s€ · Bandanteil 83,65\s€$/u),
    ).toBeVisible();
    await expect(dialog.queryByText(/Fehlbetrag/u)).toBeNull();
    await expect(dialog.getByText(de.lockHint)).toBeVisible();
  }}
/>

<Story
  name="Ticking someone"
  play={async ({ args, canvas, userEvent }) => {
    const dialog = within(canvas.getByRole("dialog"));
    await userEvent.click(dialog.getByRole("checkbox", { name: mara.name }));

    await expect(args.onchange).toHaveBeenCalledWith([
      { ...gig, played: [lena.id, mara.id, tobi.id] },
    ]);
  }}
/>

<Story
  name="More than the profit"
  args={{ summary: { cut: 0, amounts: [0, 150], shortfall: 50 } }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog"));
    await expect(dialog.getByText(/^2 Personen · Bandanteil 0,00\s€$/u)).toBeVisible();
    await expect(dialog.getByText(String(de.shortfall({ amount: "50,00 €" })))).toBeVisible();
  }}
/>

<Story
  name="Keeping it in the band"
  args={{ summary: { ...summary, amounts: [150.53] } }}
  play={async ({ canvas, userEvent }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    const keep = dialog.getByRole("switch", { name: de.keep });
    await expect(keep).not.toBeChecked();
    await expect(keep).toHaveAccessibleDescription(de.keepHint);

    await userEvent.click(dialog.getByText(de.keep));

    await expect(keep).toBeChecked();
    await expect(dialog.getByText(/^Tontechnik 150,53\s€ · Bandkonto 83,65\s€$/u)).toBeVisible();
    const form = keep.closest("form");
    await expect(form && new FormData(form).get("keep")).toBe("on");
  }}
/>

<Story
  name="Engineer before the cut"
  args={{ engineerFirst: true }}
  play={async ({ canvas, userEvent }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    const order = dialog.getByRole("switch", { name: de.engineerFirst });
    await expect(order).toBeChecked();
    await expect(order).toHaveAccessibleDescription(de.engineerFirstHint);
    const form = order.closest("form");
    await expect(form && new FormData(form).get("engineerFirst")).toBe("on");

    await userEvent.click(dialog.getByText(de.engineerFirst));

    await expect(order).not.toBeChecked();
  }}
/>

<Story
  name="No engineer"
  args={{ gigs: [{ ...gig, engineers: [], played: [lena.id] }] }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await expect(dialog.queryByRole("switch", { name: de.engineerFirst })).toBeNull();
  }}
/>

<Story
  name="Engineer not ticked"
  args={{ gigs: [{ ...gig, played: [lena.id] }] }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await expect(dialog.queryByRole("switch", { name: de.engineerFirst })).toBeNull();
  }}
/>

<Story
  name="Keeping all of it"
  args={{ keep: true, summary: { ...summary, cut: 512.34, amounts: [] } }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await expect(dialog.getByText(/^Alles bleibt im Bandkonto: 512,34\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Tour"
  args={{
    scope: "tour",
    gigs: [
      { ...gig, label: "Dresden" },
      { ...gig, id: fakeId("gig"), label: "Jena" },
    ],
  }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleTour }));
    await expect(dialog.getByRole("group", { name: "Dresden" })).toBeVisible();
    await expect(dialog.getByRole("group", { name: "Jena" })).toBeVisible();
  }}
/>

<Story
  name="Removed member who played"
  args={{ gigs: [{ ...gig, played: [lena.id, kai.id], former: [kai] }] }}
  play={async ({ canvas }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await expect(dialog.getByRole("checkbox", { name: kai.name })).toBeChecked();
  }}
/>

<Story
  name="Refused"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: { section: "settlement", errors: { _: messages.booksLocked }, values: {} },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = within(canvas.getByRole("dialog", { name: de.titleGig }));
    await userEvent.click(dialog.getByRole("button", { name: de.settle }));

    await expect(await dialog.findByRole("alert")).toHaveTextContent(messages.booksLocked);
    await expect(dialog.getByRole("checkbox", { name: lena.name })).toBeChecked();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: en.titleGig })).toBeVisible();
    await expect(canvas.getByRole("switch", { name: en.engineerFirst })).not.toBeChecked();
    await expect(canvas.getByText(/^2 people, €150\.53 each · band cut €83\.65$/u)).toBeVisible();
  }}
/>

<Story
  name="NotSaved"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: de.settle }));
    await expect(
      await within(dialog).findByText(getIntlayer("SaveFailed", "de").notSaved),
    ).toBeVisible();
    await expect(dialog).toBeVisible();
  }}
/>
