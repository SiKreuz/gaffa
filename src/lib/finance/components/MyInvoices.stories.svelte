<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor, within } from "storybook/test";

  import { buildGigChoice } from "#lib/testing/financeFixtures.js";
  import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";

  import MyInvoices from "./MyInvoices.svelte";

  const de = getIntlayer("MyInvoices", "de");
  const en = getIntlayer("MyInvoices", "en");
  const messages = getIntlayer("messages", "de");
  const withdrawWaiting = String(
    de.withdrawOf({ invoice: String(de.invoiceOf({ date: "30.11." })) }),
  );

  const at = new Date("2026-09-04T10:00:00Z");
  const waiting = buildInvoice({
    createdAt: new Date("2026-11-30T10:00:00Z"),
    shares: [buildShareLine({ amount: 300 }), buildShareLine({ amount: 100 })],
  });
  const paid = buildInvoice({
    createdAt: new Date("2026-08-30T10:00:00Z"),
    filedAt: at,
    bookedAt: at,
    settledAt: at,
  });

  const { Story } = defineMeta({
    title: "Finance/MyInvoices",
    component: MyInvoices,
    args: { invoices: [waiting, paid] },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(de.invoiceOf({ date: "30.11." })))).toBeVisible();
    await expect(canvas.getByText(/^400,00\s€$/u)).toBeVisible();
    await expect(canvas.getByText(de.waiting)).toBeVisible();
    await expect(canvas.getByText(String(de.paidOn({ date: "04.09." })))).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: /zurückziehen$/u })).toHaveLength(1);
    await expect(
      canvas.getByRole("link", { name: String(de.openFile({ name: waiting.file.name })) }),
    ).toHaveAttribute("href", `/finances/invoices/${waiting.id}`);
  }}
/>

<Story
  name="Withdraws"
  args={{ invoices: [waiting], onwithdrawn: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const actions: (string | null)[] = [];
    canvasElement.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        actions.push(event.target.getAttribute("action"));
      }
    });

    await userEvent.click(canvas.getByRole("button", { name: withdrawWaiting }));
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: withdrawWaiting }));

    await expect(actions).toStrictEqual(["?view=shares&/withdrawInvoice"]);
    await waitFor(() => expect(args.onwithdrawn).toHaveBeenCalledOnce());
    await waitFor(() => expect(canvas.getByRole("heading", { name: de.title })).toHaveFocus());
  }}
/>

<Story
  name="Empty"
  args={{ invoices: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.none)).toBeVisible();
  }}
/>

<Story
  name="WithdrawRefused"
  args={{ error: String(messages.errors.invoiceChecked) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      String(messages.errors.invoiceChecked),
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.title)).toBeVisible();
    await expect(canvas.getByText(en.waiting)).toBeVisible();
  }}
/>

<Story
  name="LongNamesOnAPhone"
  args={{
    invoices: [
      buildInvoice({
        shares: [1, 2, 3].map(() =>
          buildShareLine({
            scope: {
              kind: "gig",
              gig: buildGigChoice({
                venue: { name: faker.lorem.words(5), city: faker.lorem.word() },
              }),
            },
          }),
        ),
      }),
    ],
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>
