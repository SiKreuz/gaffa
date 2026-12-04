<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import { receiptDraft } from "#lib/finance/finance.js";
  import { buildLedgerEntry, buildPerson, buildReceipt } from "#lib/testing/financeFixtures.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import EntryForm from "./EntryForm.svelte";

  const de = getIntlayer("EntryForm", "de");
  const en = getIntlayer("EntryForm", "en");
  const deForm = getIntlayer("SectionForm", "de");
  const messages = getIntlayer("messages", "de").errors;

  const me = buildPerson();
  const lena = buildMember();
  const people = [buildMember({ id: me.id, name: me.name }), lena];
  const gigPage = `/gigs/${faker.string.uuid()}`;

  const fuel = buildLedgerEntry({
    direction: "expense",
    category: "travel",
    amount: 96.4,
    date: "2026-11-14",
    heldBy: me,
    createdById: me.id,
    receipt: buildReceipt("tankbeleg.jpg"),
  });

  const blank = {
    id: null,
    direction: "income" as const,
    category: "fee" as const,
    amount: null,
    date: "2026-11-14",
    note: "",
    heldBy: null,
    payLater: false,
    receipt: null,
  };

  const posted = (canvasElement: HTMLElement, name: string) =>
    canvasElement.querySelector<HTMLInputElement>(`input[name=${name}]:not([type=radio])`)?.value;

  const { Story } = defineMeta({
    title: "Finance/EntryForm",
    component: EntryForm,
    args: {
      draft: blank,
      access: "all",
      userId: me.id,
      people,
      errors: {},
      onsaved: fn(),
      oncancel: fn(),
    },
  });
</script>

<Story
  name="New"
  play={async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvas.getByRole("heading", { name: de.newTitle })).toBeVisible();
    const form = canvasElement.querySelector("form");
    await expect(form).toHaveAttribute("action", "?/addEntry");
    await expect(form).toHaveAttribute("enctype", "multipart/form-data");
    await userEvent.type(canvas.getByRole("textbox", { name: de.amount }), "235,5");
    await userEvent.click(canvas.getByRole("button", { name: deForm.save }));
    await expect(args.onsaved).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="CategorySetsDirection"
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.category }), "catering");
    await expect(canvas.getByRole("combobox", { name: de.direction })).toHaveValue("expense");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.category }), "merch");
    await expect(canvas.getByRole("combobox", { name: de.direction })).toHaveValue("income");
  }}
/>

<Story
  name="WhoHasTheMoney"
  play={async ({ canvas, userEvent }) => {
    const cash = canvas.getByRole("combobox", { name: de.whereIsCash });
    await expect(cash).toHaveValue("");
    await expect(cash).toHaveDisplayValue(de.bandAccount);
    await userEvent.selectOptions(cash, lena.id);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.direction }), "expense");
    await expect(canvas.getByRole("combobox", { name: de.whoPaid })).toHaveValue(lena.id);
  }}
/>

<Story
  name="Existing"
  args={{ draft: fuel }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: de.editTitle })).toBeVisible();
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/updateEntry");
    await expect(canvas.getByRole("textbox", { name: de.amount })).toHaveValue("96,4");
    await expect(canvas.getByRole("textbox", { name: de.note })).toHaveValue(fuel.note);
    await expect(canvasElement.querySelector("input[name=id]")).toHaveValue(fuel.id);
    await expect(canvas.getByRole("combobox", { name: de.whoPaid })).toHaveValue(me.id);
    await expect(
      canvas.getByText(String(de.currentReceipt({ name: "tankbeleg.jpg" }))),
    ).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: de.removeReceipt })).not.toBeChecked();
    await expect(canvas.getByRole("button", { name: de.delete })).toBeVisible();
  }}
/>

<Story
  name="KeepsADeletedPayer"
  args={{ draft: { ...fuel, heldBy: buildPerson() }, people: [lena] }}
  play={async ({ canvas, args }) => {
    await expect(canvas.getByRole("combobox", { name: de.whoPaid })).toHaveDisplayValue(
      args.draft.heldBy?.name ?? "",
    );
  }}
/>

<Story
  name="UploadsAPhoneHeicPhoto"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(de.receipt);
    await expect(input).toHaveAttribute("name", "receipt");
    await userEvent.upload(
      input,
      new File([faker.lorem.paragraph()], "IMG_0042.HEIC", { type: "image/heic" }),
    );
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("IMG_0042.HEIC")).toBeVisible();
  }}
/>

<Story
  name="RefusesAnUnknownFileType"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(de.receipt);
    await userEvent.upload(input, new File(["<svg/>"], "beleg.svg", { type: "image/svg+xml" }));
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText(de.problems.fileTypeNotAllowed)).toBeVisible();
  }}
/>

<Story
  name="MemberSubmitsAReceipt"
  args={{ draft: receiptDraft("2026-11-14", me), access: "own" }}
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: de.submitTitle })).toBeVisible();
    await expect(canvas.queryByRole("combobox", { name: de.direction })).toBeNull();
    await expect(posted(canvasElement, "direction")).toBe("expense");
    const category = canvas.getByRole("combobox", { name: de.category });
    await expect(within(category).queryByRole("option", { name: de.categories.fee })).toBeNull();
    await expect(
      within(category).queryByRole("option", { name: de.categories.support }),
    ).toBeNull();
    const payer = canvas.getByRole("group", { name: de.whoPaid });
    const form = canvasElement.querySelector("form");
    await expect(within(payer).getByRole("radio", { name: de.paidMyself })).toBeChecked();
    await expect(form).toHaveFormValues({ heldById: me.id });
    await userEvent.click(within(payer).getByRole("radio", { name: de.paidByBand }));
    await expect(form).toHaveFormValues({ heldById: "" });
    await expect(canvas.getByRole("button", { name: de.submit })).toBeEnabled();
  }}
/>

<Story
  name="BandAccountExpenseToPayLater"
  args={{ draft: { ...blank, direction: "expense", category: "support" } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const paid = canvas.getByRole("checkbox", { name: de.alreadyPaid });
    const form = canvasElement.querySelector("form");
    await expect(paid).toBeChecked();
    await expect(form).not.toHaveFormValues({ payLater: "on" });
    await userEvent.click(paid);
    await expect(form).toHaveFormValues({ payLater: "on" });
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.whoPaid }), lena.id);
    await expect(canvas.queryByRole("checkbox", { name: de.alreadyPaid })).toBeNull();
    await expect(form).not.toHaveFormValues({ payLater: "on" });
  }}
/>

<Story
  name="EditsAnUnpaidInvoice"
  args={{ draft: buildLedgerEntry({ direction: "expense", heldBy: null, payLater: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: de.alreadyPaid })).not.toBeChecked();
  }}
/>

<Story
  name="NoPaidQuestionOnIncome"
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("checkbox", { name: de.alreadyPaid })).toBeNull();
  }}
/>

<Story
  name="MemberSubmitsAnUnpaidInvoice"
  args={{ draft: receiptDraft("2026-11-14", null), access: "own" }}
  parameters={atPath(gigPage, "viewer")}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const payer = canvas.getByRole("group", { name: de.whoPaid });
    await expect(within(payer).getByRole("radio", { name: de.paidByBand })).toBeChecked();
    await expect(canvas.getByText(de.paidByBandHint)).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: de.alreadyPaid }));
    await expect(canvas.queryByText(de.paidByBandHint)).toBeNull();
    await expect(canvasElement.querySelector("form")).toHaveFormValues({ payLater: "on" });
  }}
/>

<Story
  name="SoundEngineerSubmitsAReceipt"
  args={{ draft: receiptDraft("2026-11-14", me), access: "paidByMe" }}
  parameters={atPath(gigPage, "crew")}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("group", { name: de.whoPaid })).toBeNull();
    await expect(posted(canvasElement, "heldById")).toBe(me.id);
    await expect(posted(canvasElement, "direction")).toBe("expense");
    await expect(canvas.queryByRole("checkbox", { name: de.alreadyPaid })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.submit })).toBeEnabled();
  }}
/>

<Story
  name="OnAPhone"
  args={{ draft: receiptDraft("2026-11-14", me), access: "own" }}
  parameters={atPath(gigPage, "viewer")}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.receipt)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.submit })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { amount: "Bitte einen Betrag über 0 angeben" } }}
  play={async ({ canvas }) => {
    const amount = canvas.getByRole("textbox", { name: de.amount });
    await expect(amount).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.getByText("Bitte einen Betrag über 0 angeben")).toBeVisible();
  }}
/>

<Story
  name="Refused"
  args={{ draft: fuel, errors: { _: messages.entrySettled } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(messages.entrySettled);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ draft: fuel }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.editTitle })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.amount })).toHaveValue("96.4");
    await expect(canvas.getByRole("combobox", { name: en.category })).toHaveDisplayValue(
      en.categories.travel,
    );
    await expect(canvas.getByText(en.fileInput.choose)).toBeVisible();
    await expect(canvas.getByText(en.fileInput.none)).toBeVisible();
  }}
/>
