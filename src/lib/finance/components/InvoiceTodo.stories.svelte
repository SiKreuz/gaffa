<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor, within } from "storybook/test";

  import { spillingCells } from "#lib/testing/dom.js";
  import { buildGigChoice, buildPerson, buildTour } from "#lib/testing/financeFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";

  import InvoiceTodo from "./InvoiceTodo.svelte";

  const de = getIntlayer("InvoiceTodo", "de");
  const en = getIntlayer("InvoiceTodo", "en");

  const at = new Date("2026-12-01T10:00:00Z");
  const lena = buildPerson({ name: "Lena K." });
  const invoice = buildInvoice({
    person: lena,
    createdAt: new Date("2026-11-30T10:00:00Z"),
    shares: [
      buildShareLine({
        person: lena,
        amount: 219.3,
        scope: {
          kind: "gig",
          gig: buildGigChoice({ venue: { name: "Werk 2", city: "Leipzig" } }),
        },
      }),
      buildShareLine({
        person: lena,
        amount: 180.7,
        scope: {
          kind: "gig",
          gig: buildGigChoice({ venue: { name: "Molotow", city: "Hamburg" } }),
        },
      }),
    ],
  });
  const title = String(de.title({ name: "Lena K." }));
  const tick = (check: string) => String(de.tick({ check, invoice: title }));
  const tickSettled = String(
    de.tickSettled({ check: de.checks.settled, label: de.paidOut, invoice: title }),
  );

  function submitted(root: HTMLElement): FormData[] {
    const forms: FormData[] = [];
    root.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        forms.push(new FormData(event.target, event.submitter));
      }
    });
    return forms;
  }

  const { Story } = defineMeta({
    title: "Finance/InvoiceTodo",
    component: InvoiceTodo,
    args: { invoice },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await expect(canvas.getByRole("cell", { name: "30.11." })).toBeVisible();
    await expect(canvas.getByRole("rowheader")).toHaveTextContent(/Werk 2, Leipzig/u);
    await expect(canvas.getByText(String(de.fromGigs({ count: 2 })))).toBeVisible();
    await expect(canvas.getByRole("rowheader")).toHaveTextContent(/Molotow, Hamburg/u);
    await expect(canvas.getByText(/^400,00\s€$/u)).toBeVisible();
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(3);
    await expect(canvas.getByText(de.paidOut)).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: String(de.openFile({ name: invoice.file.name })) }),
    ).toHaveAttribute("href", `/finances/invoices/${invoice.id}`);
  }}
/>

<Story
  name="TicksPaidOut"
  args={{ onresult: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);

    await userEvent.click(canvas.getByRole("checkbox", { name: tickSettled }));
    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(
        String(de.announce.ticked({ check: de.checks.settled, invoice: title })),
      ),
    );

    await expect(forms[0]?.get("check")).toBe("settled");
    await expect(forms[0]?.get("on")).toBe("1");
    await expect(JSON.parse(String(forms[0]?.get("items")))).toStrictEqual([
      { kind: "invoice", id: invoice.id },
    ]);
  }}
/>

<Story
  name="AnnouncesTheInvoiceAsDone"
  args={{ invoice: { ...invoice, filedAt: at, bookedAt: at }, onresult: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: tickSettled }));

    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(
        String(de.announce.doneAndGone({ invoice: title })),
      ),
    );
  }}
/>

<Story
  name="FailedCheckFallsBack"
  args={{ onresult: fn() }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: tick(de.checks.filed) });

    await userEvent.click(box);

    await waitFor(() => expect(box).not.toBeChecked());
    await expect(args.onresult).toHaveBeenCalledWith("");
  }}
/>

<Story
  name="Done"
  args={{ invoice: { ...invoice, filedAt: at, bookedAt: at, settledAt: at } }}
  play={async ({ canvas }) => {
    for (const box of canvas.getAllByRole("checkbox")) {
      await expect(box).toBeChecked();
    }
  }}
/>

<Story
  name="Tour"
  args={{
    invoice: buildInvoice({
      shares: [buildShareLine({ scope: { kind: "tour", tour: buildTour({ name: "Herbst" }) } })],
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.fromTours({ count: 1 })))).toBeVisible();
    await expect(canvas.getByRole("rowheader")).toHaveTextContent(/Herbst/u);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 2, name: String(en.title({ name: "Lena K." })) }),
    ).toBeVisible();
    await expect(canvas.getByText(en.paidOut)).toBeVisible();
  }}
/>

<Story
  name="LongNamesOnAPhone"
  args={{
    invoice: buildInvoice({
      person: buildPerson({ name: faker.lorem.words(5) }),
      shares: [
        buildShareLine({
          scope: {
            kind: "gig",
            gig: buildGigChoice({
              venue: { name: faker.lorem.words(6), city: faker.lorem.word() },
            }),
          },
        }),
      ],
    }),
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    const page = canvasElement.ownerDocument.documentElement;
    await expect(overflowing(canvasElement)).toEqual([]);
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  }}
/>

<Story
  name="FinanceWithdraws"
  args={{ onresult: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);

    await userEvent.click(
      canvas.getByRole("button", { name: String(de.withdrawOf({ invoice: title })) }),
    );
    const dialog = within(canvas.getByRole("dialog"));
    await userEvent.click(
      dialog.getByRole("button", { name: String(de.withdrawOf({ invoice: title })) }),
    );

    await expect(forms[0]?.get("id")).toBe(invoice.id);
    await expect(forms[0]?.get("from")).toBe("todo");
    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(String(de.announce.withdrawn({ invoice: title }))),
    );
  }}
/>

<Story
  name="NoWithdrawOnceChecked"
  args={{ invoice: { ...invoice, filedAt: at } }}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(de.withdrawOf({ invoice: title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="ManySharesStayOnOneRow"
  args={{
    invoice: buildInvoice({
      person: lena,
      shares: Array.from({ length: 8 }, () => buildShareLine({ person: lena })),
    }),
  }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(String(de.shareCount({ count: 8 })))).toBeVisible();
    const row = canvasElement.querySelector("tbody tr");
    await expect(row?.getBoundingClientRect().height).toBeLessThan(60);
    await expect(overflowing(canvasElement)).toEqual([]);
    await expect(spillingCells(canvasElement)).toEqual([]);
  }}
/>
