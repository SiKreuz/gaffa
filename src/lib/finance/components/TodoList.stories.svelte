<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";
  import { assert } from "vitest";

  import {
    buildGigChoice,
    buildPerson,
    buildTodoEntry,
    onBand,
    onGig,
  } from "#lib/testing/financeFixtures.js";
  import { onUpdate } from "#lib/testing/forms.js";
  import { buildInvoice, buildShareLine } from "#lib/testing/invoiceFixtures.js";

  import type { Invoice } from "../invoice.types";
  import type { TodoEntry } from "../todo.types";
  import TodoList from "./TodoList.svelte";

  const de = getIntlayer("TodoList", "de");
  const group = getIntlayer("TodoGroup", "de");
  const messages = getIntlayer("messages", "de").errors;
  const en = getIntlayer("TodoList", "en");

  const at = new Date("2026-11-20T10:00:00Z");
  const [lena, mara] = [buildPerson({ name: "Lena" }), buildPerson({ name: "Mara" })];
  const kabelsalat = buildGigChoice({
    date: "2026-11-14",
    venue: { name: "Club Kabelsalat", city: "Leipzig" },
  });
  const molotow = buildGigChoice({
    date: "2026-09-02",
    venue: { name: "Molotow", city: "Hamburg" },
  });
  const entries = [
    buildTodoEntry({
      scope: onGig(kabelsalat),
      direction: "expense",
      amount: 84.2,
      heldBy: lena,
      filedAt: at,
    }),
    buildTodoEntry({ scope: onGig(kabelsalat), direction: "expense", amount: 15.8, heldBy: mara }),
    buildTodoEntry({ scope: onGig(molotow), direction: "income", amount: 300, heldBy: null }),
  ];
  const finished = buildTodoEntry({
    scope: onBand,
    date: "2026-03-04",
    direction: "expense",
    heldBy: null,
    filedAt: at,
    bookedAt: at,
  });

  const filedOnly = (note: string) =>
    buildTodoEntry({
      scope: onGig(kabelsalat),
      direction: "expense",
      note,
      heldBy: null,
      filedAt: at,
    });
  const [strings, cables] = [filedOnly("Saiten"), filedOnly("Kabel")];
  let listed = $state<TodoEntry[]>([]);
  const booking = (note: string) =>
    new RegExp(`^${group.checks.booked}: ${note}, ${group.bandAccount}`, "u");

  const invoice = buildInvoice({
    person: lena,
    createdAt: new Date("2026-10-01T10:00:00Z"),
    shares: [buildShareLine({ person: lena, amount: 400 })],
  });
  const invoiceTodo = getIntlayer("InvoiceTodo", "de");
  const lenasInvoice = String(invoiceTodo.title({ name: "Lena" }));
  const lenasFuel = buildTodoEntry({
    scope: onGig(kabelsalat),
    direction: "expense",
    note: "Sprit",
    heldBy: lena,
  });
  let listedInvoices = $state<Invoice[]>([]);

  const factOf = (canvasElement: HTMLElement, label: string) =>
    [...canvasElement.querySelectorAll("dt")].find((term) => term.textContent === label)
      ?.nextElementSibling?.textContent;

  const { Story } = defineMeta({
    title: "Finance/TodoList",
    component: TodoList,
    args: { entries, filter: { done: false, person: null } },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas, canvasElement }) => {
    const headings = canvas.getAllByRole("heading", { level: 2 });
    await expect(headings.map((heading) => heading.textContent?.trim())).toStrictEqual([
      "Molotow, Hamburg",
      "Club Kabelsalat, Leipzig",
    ]);
    await expect(factOf(canvasElement, de.unfiled)).toBe("2");
    await expect(factOf(canvasElement, de.unbooked)).toBe("3");
    await expect(factOf(canvasElement, de.unsettled)).toMatch(/^3 .*100(?:,00)?\s€/u);
    await expect(canvas.getByRole("switch", { name: de.showDone })).not.toBeChecked();
    await expect(canvas.getByRole("combobox", { name: de.person })).toHaveValue("");
  }}
/>

<Story
  name="FilterKeepsScrollAndFocus"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("form", { name: de.filters })).toHaveAttribute(
      "data-sveltekit-reset",
      "false",
    );
  }}
/>

<Story
  name="Empty"
  args={{ entries: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.allDone)).toBeVisible();
    await expect(canvas.queryByRole("heading", { level: 2 })).toBeNull();
  }}
/>

<Story
  name="ForOnePerson"
  args={{ filter: { done: false, person: mara.id } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: de.person })).toHaveValue(mara.id);
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    await expect(canvas.getAllByRole("rowheader")).toHaveLength(1);
  }}
/>

<Story
  name="WithFinished"
  args={{ entries: [...entries, finished], filter: { done: true, person: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: de.showDone })).toBeChecked();
    const headings = canvas.getAllByRole("heading", { level: 2 });
    await expect(headings).toHaveLength(3);
    await expect(headings[2]).toHaveTextContent(/März 2026/u);
  }}
/>

<Story
  name="AnnouncesACheck"
  play={async ({ canvas, userEvent }) => {
    const [box] = canvas.getAllByRole("checkbox", {
      name: new RegExp(`^${group.checks.filed}: `, "u"),
    });
    assert(box);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent(/^$/u);

    await userEvent.click(box);

    await waitFor(() =>
      expect(status).toHaveTextContent(new RegExp(`^${group.checks.filed}`, "u")),
    );
  }}
/>

<Story
  name="FocusMovesToTheNextEntryOnceOneIsDone"
  asChild
  beforeEach={() => {
    listed = [strings, cables];
    onUpdate(() => {
      listed = [cables];
    });
  }}
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole("checkbox", { name: booking("Saiten") }).focus();

    await userEvent.keyboard(" ");

    await waitFor(() =>
      expect(document.activeElement).toBe(canvas.getByRole("checkbox", { name: booking("Kabel") })),
    );
  }}
>
  <TodoList entries={listed} filter={{ done: false, person: null }} />
</Story>

<Story
  name="FocusMovesToTheListOnceTheLastIsDone"
  asChild
  beforeEach={() => {
    listed = [strings];
    onUpdate(() => {
      listed = [];
    });
  }}
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole("checkbox", { name: booking("Saiten") }).focus();

    await userEvent.keyboard(" ");

    await waitFor(() =>
      expect(document.activeElement).toBe(canvas.getByRole("region", { name: de.title })),
    );
    await expect(canvas.getByText(de.allDone)).toBeVisible();
  }}
>
  <TodoList entries={listed} filter={{ done: false, person: null }} />
</Story>

<Story
  name="FocusStaysOnTheBulkCheck"
  asChild
  beforeEach={() => {
    listed = [strings, cables].map((entry) => ({ ...entry, filedAt: null }));
    onUpdate(() => {
      listed = [strings, cables];
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const names = { check: group.checks.filed, group: "Club Kabelsalat, Leipzig" };
    canvas.getByRole("button", { name: String(group.tickAll(names)) }).focus();

    await userEvent.keyboard("{Enter}");

    await waitFor(() =>
      expect(document.activeElement).toBe(
        canvas.getByRole("button", { name: String(group.clearAll(names)) }),
      ),
    );
  }}
>
  <TodoList entries={listed} filter={{ done: false, person: null }} />
</Story>

<Story
  name="FocusMovesOnOnceAnInvoiceIsPaid"
  asChild
  beforeEach={() => {
    listedInvoices = [{ ...invoice, filedAt: at, bookedAt: at }];
    onUpdate(() => {
      listedInvoices = [];
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const settled = `${group.checks.settled}, `;
    canvas
      .getByRole("checkbox", {
        name: String(
          invoiceTodo.tickSettled({
            check: invoiceTodo.checks.settled,
            label: invoiceTodo.paidOut,
            invoice: lenasInvoice,
          }),
        ),
      })
      .focus();

    await userEvent.keyboard(" ");

    await waitFor(() =>
      expect(document.activeElement).toBe(
        canvas.getByRole("checkbox", { name: new RegExp(`^${settled}.*: Sprit`, "u") }),
      ),
    );
  }}
>
  <TodoList
    entries={[lenasFuel]}
    invoices={listedInvoices}
    filter={{ done: false, person: null }}
  />
</Story>

<Story
  name="FocusMovesOnOnceAnInvoiceIsWithdrawn"
  asChild
  beforeEach={() => {
    listedInvoices = [invoice];
    onUpdate(() => {
      listedInvoices = [];
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const name = String(invoiceTodo.withdrawOf({ invoice: lenasInvoice }));
    await userEvent.click(canvas.getByRole("button", { name }));
    const dialog = within(canvas.getByRole("dialog"));

    await userEvent.click(dialog.getByRole("button", { name }));

    await waitFor(() =>
      expect(document.activeElement).toBe(
        canvas.getByRole("checkbox", { name: new RegExp(`^${group.checks.filed}: Sprit`, "u") }),
      ),
    );
  }}
>
  <TodoList
    entries={[lenasFuel]}
    invoices={listedInvoices}
    filter={{ done: false, person: null }}
  />
</Story>

<Story
  name="CheckFailed"
  args={{ form: { section: "todo", errors: { _: messages.invalidRequest }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(messages.invalidRequest);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.unbooked)).toBeVisible();
    await expect(canvas.getByRole("switch", { name: en.showDone })).toBeVisible();
  }}
/>

<Story
  name="OnASmallPhone"
  args={{
    entries: [
      ...entries,
      buildTodoEntry({
        note: faker.lorem.words(14),
        heldBy: buildPerson({ name: faker.lorem.words(5) }),
      }),
    ],
  }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="WithInvoices"
  args={{ invoices: [invoice], uninvoiced: [{ person: mara, amount: 250 }] }}
  play={async ({ canvas, canvasElement }) => {
    const headings = canvas.getAllByRole("heading", { level: 2 });
    await expect(headings[1]).toHaveTextContent(lenasInvoice);
    await expect(canvas.getByText(getIntlayer("UninvoicedShares", "de").title)).toBeVisible();
    const unsettled = factOf(canvasElement, de.unsettled) ?? "";
    await expect(unsettled).toMatch(/100,00\s€ zurückzuzahlen/u);
    await expect(unsettled).toMatch(/400,00\s€ Anteile auszuzahlen/u);
  }}
/>

<Story
  name="BandAccountInvoiceStillToPay"
  args={{
    entries: [
      ...entries,
      buildTodoEntry({ scope: onGig(molotow), direction: "expense", amount: 150, payLater: true }),
    ],
  }}
  play={async ({ canvasElement }) => {
    const unsettled = factOf(canvasElement, de.unsettled) ?? "";
    const amount = "150,00\u00A0€";
    await expect(unsettled).toContain(String(de.toPay({ amount })));
    await expect(unsettled).not.toContain(String(de.owed({ amount })));
  }}
/>

<Story
  name="OnlyInvoices"
  args={{ invoices: [invoice], filter: { done: false, person: null, kind: "invoices" } }}
  play={async ({ canvas, canvasElement }) => {
    const headings = canvas.getAllByRole("heading", { level: 2 });
    await expect(headings).toHaveLength(1);
    await expect(canvas.getByRole("combobox", { name: de.kind })).toHaveValue("invoices");
    await expect(factOf(canvasElement, de.unfiled)).toBe("1");
  }}
/>

<Story
  name="OnlyEntries"
  args={{
    invoices: [invoice],
    uninvoiced: [{ person: mara, amount: 250 }],
    filter: { done: false, person: null, kind: "entries" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("heading", { level: 2, name: lenasInvoice })).toBeNull();
    await expect(canvas.queryByText(getIntlayer("UninvoicedShares", "de").title)).toBeNull();
  }}
/>

<Story
  name="NothingOfThatKind"
  args={{ filter: { done: false, person: null, kind: "invoices" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.noMatch)).toBeVisible();
    await expect(canvas.queryByText(de.allDone)).toBeNull();
  }}
/>
