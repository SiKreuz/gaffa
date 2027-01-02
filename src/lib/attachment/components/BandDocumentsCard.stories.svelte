<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor, within } from "storybook/test";

  import { buildBandDocument } from "#lib/testing/attachmentFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import BandDocumentsCard from "./BandDocumentsCard.svelte";

  const rider = buildBandDocument({
    title: "Tech Rider",
    name: "Band_Rider_2026.pdf",
    kind: "rider",
    size: 290_816,
    version: 3,
    updatedAt: new Date("2026-10-12T10:00:00Z"),
  });
  const plot = buildBandDocument({ title: "Stage Plot", kind: "stagePlot", onEveryGig: false });

  const de = getIntlayer("BandDocumentsCard", "de");
  const row = getIntlayer("BandDocumentRow", "de");
  const en = getIntlayer("BandDocumentsCard", "en");
  const { validation } = getIntlayer("messages", "de");

  const { Story } = defineMeta({
    title: "Attachment/BandDocumentsCard",
    component: BandDocumentsCard,
    args: { documents: [rider, plot], form: null },
  });
</script>

<Story
  name="List"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(rider.title)).toBeVisible();
    await expect(
      canvas.getByText(
        `${rider.name} · 284 KB · ${row.version({ version: 3, date: "12.10.2026" })}`,
      ),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: rider.title })).toHaveAttribute(
      "href",
      `/settings/band-documents/${rider.id}`,
    );
  }}
/>

<Story
  name="Toggle"
  play={async ({ canvas, userEvent }) => {
    const riderSwitch = canvas.getByRole("switch", {
      name: row.onEveryGigOf({ title: rider.title }),
    });
    const plotSwitch = canvas.getByRole("switch", {
      name: row.onEveryGigOf({ title: plot.title }),
    });
    await expect(riderSwitch).toBeChecked();
    await expect(plotSwitch).not.toBeChecked();

    await userEvent.click(plotSwitch);

    await expect(plotSwitch).toBeChecked();
  }}
/>

<Story
  name="New version"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(row.newVersionOf({ title: rider.title }));
    const tooLarge = new File([new Uint8Array(26 * 1024 * 1024)], "Rider.pdf");

    await userEvent.upload(input, tooLarge);

    await expect(canvas.getByText(validation.fileTooLarge)).toBeVisible();
  }}
/>

<Story
  name="New version refused by the server can be picked again"
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText<HTMLInputElement>(row.newVersionOf({ title: rider.title }));
    const submitted = fn((event: Event) => event.preventDefault());
    input.form?.addEventListener("submit", submitted);
    const file = new File(["%PDF"], "Rider.pdf");

    await userEvent.upload(input, file);
    await userEvent.upload(input, file);

    await expect(submitted).toHaveBeenCalledTimes(2);
  }}
/>

<Story
  name="Add"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    const file = new File(["%PDF"], "Stageplot_2026.png", { type: "image/png" });

    await userEvent.upload(canvas.getByLabelText(de.file), file);

    await expect(canvas.getByRole("textbox", { name: de.documentTitle })).toHaveValue(
      de.suggestedTitle.stagePlot,
    );
    await expect(canvas.getByRole("combobox", { name: de.kind })).toHaveValue("stagePlot");
    await expect(canvas.getByText(file.name)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.save })).toBeEnabled();
  }}
/>

<Story
  name="Clear a refused file"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    const tooLarge = new File([new Uint8Array(26 * 1024 * 1024)], "Rider.pdf");
    await userEvent.upload(canvas.getByLabelText(de.file), tooLarge);
    await expect(canvas.getByText(validation.fileTooLarge)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.fileInput.clear }));

    await expect(canvas.queryByText(validation.fileTooLarge)).toBeNull();
    await expect(canvas.getByText(de.fileInput.none)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.save })).toBeEnabled();
  }}
/>

<Story
  name="Add a press kit"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    const file = new File(["PK"], "Pressekit 2026.zip", { type: "application/zip" });

    await userEvent.upload(canvas.getByLabelText(de.file), file);

    await expect(canvas.getByRole("textbox", { name: de.documentTitle })).toHaveValue(
      "Pressekit 2026",
    );
  }}
/>

<Story
  name="Invalid title"
  args={{
    form: { section: "bandDocuments", errors: { title: validation.titleRequired }, values: {} },
  }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    await userEvent.upload(canvas.getByLabelText(de.file), new File(["x"], "Notizen.txt"));
    await userEvent.clear(canvas.getByRole("textbox", { name: de.documentTitle }));

    await userEvent.click(canvas.getByRole("button", { name: de.save }));

    await expect(await canvas.findByText(validation.titleRequired)).toBeVisible();
  }}
/>

<Story
  name="Cancel after an error"
  args={{
    form: { section: "bandDocuments", errors: { title: validation.titleRequired }, values: {} },
  }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.add }));
    await userEvent.upload(canvas.getByLabelText(de.file), new File(["x"], "Notizen.txt"));
    await userEvent.clear(canvas.getByRole("textbox", { name: de.documentTitle }));
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await canvas.findByText(validation.titleRequired);

    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(canvas.queryByRole("textbox", { name: de.documentTitle })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: de.add }));

    await expect(canvas.queryByText(validation.titleRequired)).toBeNull();
    await expect(canvas.getByRole("textbox", { name: de.documentTitle })).toHaveValue("");
    await expect(canvas.getByRole("button", { name: de.save })).toBeEnabled();
  }}
/>

<Story
  name="Delete confirm"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: row.remove({ title: rider.title }) }));

    const dialog = within(canvas.getByRole("dialog"));
    await expect(dialog.getByText(row.confirmDelete({ title: rider.title }))).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ documents: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.empty)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: rider.title })).toBeVisible();
    await expect(canvas.queryByRole("switch")).toBeNull();
    await expect(canvas.queryByLabelText(row.newVersionOf({ title: rider.title }))).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.add })).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: row.remove({ title: rider.title }) }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.hint)).toBeVisible();
  }}
/>

<Story
  name="NotSavedTurnsTheSwitchBack"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const plotSwitch = canvas.getByRole("switch", {
      name: row.onEveryGigOf({ title: plot.title }),
    });
    await userEvent.click(plotSwitch);
    await waitFor(() => expect(plotSwitch).not.toBeChecked());
  }}
/>
