<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor } from "storybook/test";

  import { attach, hiddenValue, posted } from "#lib/testing/dom.js";
  import { buildGigChoice, buildPerson } from "#lib/testing/financeFixtures.js";
  import { buildShareLine } from "#lib/testing/invoiceFixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import InvoiceUpload from "./InvoiceUpload.svelte";

  const de = getIntlayer("InvoiceUpload", "de");
  const en = getIntlayer("InvoiceUpload", "en");
  const messages = getIntlayer("messages", "de");
  const pdf = new File(["%PDF-1.4"], "rechnung.pdf", { type: "application/pdf" });

  const lena = buildPerson({ name: "Lena" });
  const jonas = buildPerson({ name: "Jonas" });
  const gigAt = (name: string, date: string) => ({
    kind: "gig" as const,
    gig: buildGigChoice({ date, venue: { name, city: "Leipzig" } }),
  });
  const werk = buildShareLine({ person: lena, amount: 300, scope: gigAt("Werk 2", "2026-11-14") });
  const conne = buildShareLine({
    person: lena,
    amount: 200,
    scope: gigAt("Conne Island", "2026-11-21"),
  });
  const his = buildShareLine({
    person: jonas,
    amount: 400,
    scope: gigAt("UT Connewitz", "2026-10-03"),
  });

  const { Story } = defineMeta({
    title: "Finance/InvoiceUpload",
    component: InvoiceUpload,
    args: { shares: [werk, conne], userId: lena.id },
    parameters: atPath("/finances", "viewer"),
  });
</script>

<Story
  name="PicksShares"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText(de.fileHint)).toBeVisible();
    const boxes = canvas.getAllByRole("checkbox");
    await expect(boxes).toHaveLength(2);

    for (const box of boxes) {
      await userEvent.click(box);
    }

    await expect(canvas.getByRole("status")).toHaveTextContent(/^500,00\s€$/u);
    await expect(posted(canvasElement, "shares")).toStrictEqual([werk.id, conne.id]);
    await expect(canvas.getByRole("button", { name: de.submit })).toBeVisible();
  }}
/>

<Story
  name="NothingOpen"
  args={{ shares: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.nothingOpen)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.submit })).toBeNull();
  }}
/>

<Story
  name="Invalid"
  args={{
    errors: {
      shares: String(messages.validation.sharesRequired),
      _: String(messages.errors.sharesTaken),
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: de.forWhich })).toHaveAccessibleDescription(
      String(messages.validation.sharesRequired),
    );
    await expect(canvas.getByText(String(messages.errors.sharesTaken))).toBeVisible();
  }}
/>

<Story
  name="FinanceForSomeoneElse"
  args={{ shares: [werk, conne, his], picker: true }}
  parameters={atPath("/finances", "finance")}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const person = canvas.getByRole("combobox", { name: de.person });
    await expect(person).toHaveValue(lena.id);

    await userEvent.selectOptions(person, jonas.id);
    const [box] = canvas.getAllByRole("checkbox");
    if (!box) {
      throw new Error("no share for Jonas");
    }
    await userEvent.click(box);

    await expect(canvas.getAllByRole("checkbox")).toHaveLength(1);
    await expect(hiddenValue(canvasElement, "userId")).toBe(jonas.id);
    await expect(posted(canvasElement, "shares")).toStrictEqual([his.id]);
  }}
/>

<Story
  name="ResetsAfterUploadingForSomeoneElse"
  args={{ shares: [werk, conne, his], picker: true, onuploaded: fn() }}
  parameters={atPath("/finances", "finance")}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const person = canvas.getByRole("combobox", { name: de.person });
    await userEvent.selectOptions(person, jonas.id);
    await userEvent.click(canvas.getByRole("checkbox"));
    const file = canvas.getByLabelText(de.file);
    attach(file, pdf);
    await expect(await canvas.findByText(pdf.name)).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.submit }));

    await waitFor(() => expect(args.onuploaded).toHaveBeenCalledOnce());
    await expect(person).toHaveValue(lena.id);
    await expect(hiddenValue(canvasElement, "userId")).toBe(lena.id);
    await expect(posted(canvasElement, "shares")).toStrictEqual([]);
    await expect(file).toHaveValue("");
    await expect(canvas.queryByText(pdf.name)).toBeNull();
    await expect(canvas.getByText(de.fileInput.none)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.forWhich)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.submit })).toBeVisible();
  }}
/>

<Story
  name="LongNamesOnAPhone"
  args={{
    shares: [
      buildShareLine({
        person: lena,
        scope: gigAt(faker.lorem.words(7), "2026-11-14"),
      }),
    ],
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
