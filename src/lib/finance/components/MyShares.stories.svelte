<script module lang="ts">
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { attach } from "#lib/testing/dom.js";
  import { buildPerson } from "#lib/testing/financeFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";
  import { atPath } from "#lib/testing/roles.js";

  import MyShares from "./MyShares.svelte";

  const de = getIntlayer("MyShares", "de");
  const en = getIntlayer("MyShares", "en");
  const upload = getIntlayer("InvoiceUpload", "de");
  const mine = getIntlayer("MyInvoices", "de");
  const messages = getIntlayer("messages", "de");

  const lena = buildPerson({ name: "Lena" });
  const invoiceId = fakeId("invoice");
  const at = new Date("2026-09-04T10:00:00Z");
  const shares = [
    buildShareLine({ person: lena, amount: 300 }),
    buildShareLine({ person: lena, amount: 200 }),
    buildShareLine({ person: lena, amount: 400, invoiceId }),
    buildShareLine({ person: lena, amount: 50, paidAt: at }),
  ];
  const invoice = buildInvoice({
    id: invoiceId,
    person: lena,
    shares: [shares[2] ?? buildShareLine()],
  });

  type Canvas = ReturnType<typeof within>;
  type User = { click: (element: Element) => Promise<void> };

  async function uploadOne(canvas: Canvas, userEvent: User) {
    const [first] = canvas.getAllByRole("checkbox");
    if (!first) {
      throw new Error("no open share");
    }
    await userEvent.click(first);
    attach(
      canvas.getByLabelText(upload.file),
      new File(["%PDF-1.4"], "rechnung.pdf", { type: "application/pdf" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: upload.submit }));
  }

  function announcements(root: HTMLElement): string[] {
    const said: string[] = [];
    const region = root.querySelector("p[role=status]");
    if (!region) {
      throw new Error("no status region");
    }
    new MutationObserver(() => said.push(region.textContent)).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    return said;
  }

  const { Story } = defineMeta({
    title: "Finance/MyShares",
    component: MyShares,
    args: { shares, invoices: [invoice], userId: lena.id },
    parameters: atPath("/finances", "viewer"),
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^500,00\s€$/u)).toBeVisible();
    await expect(canvas.getByText(String(de.fromSettled({ count: 2 })))).toBeVisible();
    await expect(canvas.getByText(String(de.waiting({ amount: "400,00 €" })))).toBeVisible();
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(2);
    await expect(canvas.getByRole("heading", { name: de.paid })).toBeVisible();
  }}
/>

<Story
  name="Empty"
  args={{ shares: [], invoices: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(upload.nothingOpen)).toBeVisible();
    await expect(canvas.getByText(/^0,00\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="Crew"
  parameters={atPath("/finances", "crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: upload.submit })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{
    form: {
      section: "invoice",
      errors: { _: String(messages.errors.sharesTaken) },
      values: {},
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(messages.errors.sharesTaken))).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.notInvoiced)).toBeVisible();
  }}
/>

<Story
  name="AnnouncesTheUploadAndKeepsTheRest"
  play={async ({ canvas, userEvent }) => {
    const [first] = canvas.getAllByRole("checkbox");
    if (!first) {
      throw new Error("no open share");
    }
    await userEvent.click(first);
    attach(
      canvas.getByLabelText(upload.file),
      new File(["%PDF-1.4"], "rechnung.pdf", { type: "application/pdf" }),
    );

    await userEvent.click(canvas.getByRole("button", { name: upload.submit }));

    await waitFor(() =>
      expect(
        canvas.getAllByRole("status").some((region) => region.textContent === String(de.uploaded)),
      ).toBe(true),
    );
    await expect(canvas.getAllByText(String(de.uploaded))[0]).toBeInTheDocument();
    await expect(first).not.toBeChecked();
  }}
/>

<Story
  name="ClearsTheNoticeOnTheNextSubmit"
  play={async ({ canvas, userEvent }) => {
    await uploadOne(canvas, userEvent);
    await waitFor(() => expect(canvas.queryAllByText(String(de.uploaded))).toHaveLength(2));
    setActionResult({ type: "failure", status: 400 });

    const withdraw = new RegExp(String(mine.withdrawOf({ invoice: ".+" })), "u");
    await userEvent.click(canvas.getByRole("button", { name: withdraw }));
    await userEvent.click(
      within(canvas.getByRole("dialog")).getByRole("button", { name: withdraw }),
    );

    await waitFor(() => expect(canvas.queryAllByText(String(de.uploaded))).toHaveLength(0));
  }}
/>

<Story
  name="AnnouncesARepeatedNoticeAgain"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const said = announcements(canvasElement);

    await uploadOne(canvas, userEvent);
    await waitFor(() => expect(canvas.queryAllByText(String(de.uploaded))).toHaveLength(2));
    await uploadOne(canvas, userEvent);

    await waitFor(() =>
      expect(said.filter((text) => text === String(de.uploaded))).toHaveLength(2),
    );
  }}
/>

<Story
  name="OnASmallPhone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
