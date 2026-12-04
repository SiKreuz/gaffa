<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, waitFor, within } from "storybook/test";

  import { spillingCells } from "#lib/testing/dom.js";
  import {
    buildGigChoice,
    buildPerson,
    buildReceipt,
    buildTodoEntry,
    buildTodoTour,
    onBand,
    onGig,
    onTour,
  } from "#lib/testing/financeFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";

  import { todoGroups } from "../todo";
  import type { TodoGroup as Group } from "../todo";
  import TodoGroup from "./TodoGroup.svelte";

  const de = getIntlayer("TodoGroup", "de");
  const en = getIntlayer("TodoGroup", "en");

  const at = new Date("2026-11-20T10:00:00Z");
  const lena = buildPerson({ name: "Lena" });
  const kabelsalat = buildGigChoice({
    date: "2026-11-14",
    venue: { name: "Club Kabelsalat", city: "Leipzig" },
  });
  const fuel = buildTodoEntry({
    scope: onGig(kabelsalat),
    direction: "expense",
    category: "travel",
    amount: 84.2,
    date: "2026-11-14",
    note: "Sprit",
    heldBy: lena,
    receipt: buildReceipt(),
  });
  const strings = buildTodoEntry({
    scope: onGig(kabelsalat),
    direction: "expense",
    category: "gear",
    amount: 19.9,
    date: "2026-11-14",
    note: "Saiten",
    heldBy: null,
    receipt: null,
  });
  const fee = buildTodoEntry({
    scope: onGig(kabelsalat),
    direction: "income",
    category: "fee",
    amount: 600,
    date: "2026-11-15",
    note: "",
    heldBy: null,
    receipt: null,
    filedAt: at,
  });

  const herbst = buildTodoTour({ name: "Herbsttour", start: "2026-10-01", end: "2026-10-04" });
  const [first, last] = [
    buildGigChoice({ date: "2026-10-01", venue: { name: "Werk 2", city: "Leipzig" } }),
    buildGigChoice({ date: "2026-10-04", venue: { name: "Molotow", city: "Hamburg" } }),
  ];
  const tourEntries = [
    buildTodoEntry({ scope: onGig(first), tour: herbst, date: "2026-10-01", heldBy: lena }),
    buildTodoEntry({ scope: onGig(last), tour: herbst, date: "2026-10-04", heldBy: null }),
    buildTodoEntry({ scope: onTour(herbst), tour: herbst, date: "2026-10-04", note: "Mietbus" }),
  ];

  const rent = buildTodoEntry({
    scope: onBand,
    direction: "expense",
    category: "rent",
    date: "2026-11-03",
    note: "Proberaum",
    heldBy: null,
    filedAt: at,
  });

  const longGig = buildGigChoice({
    date: "2026-11-14",
    venue: { name: faker.lorem.words(9), city: faker.location.city() },
  });
  const longEntry = buildTodoEntry({
    scope: onGig(longGig),
    direction: "income",
    category: "merch",
    amount: 999_999.99,
    note: faker.lorem.words(14),
    heldBy: buildPerson({ name: faker.lorem.words(4) }),
  });

  function groupOf(...entries: Parameters<typeof todoGroups>[0]): Group {
    const [group] = todoGroups(entries);
    if (!group) {
      throw new Error("No group");
    }
    return group;
  }

  function submitted(root: HTMLElement): FormData[] {
    const forms: FormData[] = [];
    root.addEventListener("submit", (event) => {
      if (event.target instanceof HTMLFormElement) {
        forms.push(new FormData(event.target, event.submitter));
      }
    });
    return forms;
  }

  const gigGroup = groupOf(fuel, strings, fee);
  const supportInvoice = buildTodoEntry({
    scope: onGig(kabelsalat),
    direction: "expense",
    category: "support",
    date: "2026-11-14",
    note: faker.lorem.words(2),
    heldBy: null,
    payLater: true,
    filedAt: at,
    bookedAt: at,
  });
  const tick = (check: string, what: string) => new RegExp(`^${check}: ${what}`, "u");
  const tickSettled = (label: string, what: string) =>
    new RegExp(`^${de.checks.settled}, ${label}: ${what}`, "u");

  const { Story } = defineMeta({
    title: "Finance/TodoGroup",
    component: TodoGroup,
    args: { group: gigGroup },
  });
</script>

<Story
  name="Gig"
  play={async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 2, name: "Club Kabelsalat, Leipzig" });
    await expect(within(heading).getByRole("link")).toHaveAttribute(
      "href",
      `/gigs/${kabelsalat.id}#settlement`,
    );
    await expect(canvas.getByText(String(de.steps({ done: "1", total: "8" })))).toBeVisible();
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(8);
    await expect(
      canvas.getByRole("checkbox", { name: tick(de.checks.filed, "Sprit") }),
    ).not.toBeChecked();
    await expect(
      canvas.getByRole("checkbox", { name: tick(de.checks.filed, de.categories.fee) }),
    ).toBeChecked();
    await expect(canvas.getAllByText(de.missing)).toHaveLength(2);
    await expect(canvas.getByText(de.notNeeded)).toBeInTheDocument();
    await expect(canvas.getAllByText(de.bandAccount)).toHaveLength(2);
  }}
/>

<Story
  name="SettledCheckNamedByItsCaption"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.settledLabels.refund)).toBeVisible();
    await expect(canvas.getByText(de.settledLabels.received)).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", { name: tickSettled(de.settledLabels.refund, "Sprit") }),
    ).not.toBeChecked();
    await expect(
      canvas.getByRole("checkbox", {
        name: tickSettled(de.settledLabels.received, de.categories.fee),
      }),
    ).not.toBeChecked();
  }}
/>

<Story
  name="EntryNamesItsRow"
  play={async ({ canvas }) => {
    const rows = canvas.getAllByRole("rowheader").map((cell) => cell.textContent?.trim());
    await expect(rows.toSorted()).toStrictEqual(["Sprit", "Saiten", de.categories.fee].toSorted());
    await expect(canvas.getByRole("columnheader", { name: de.checks.filed })).toBeVisible();
  }}
/>

<Story
  name="ReceiptLink"
  play={async ({ canvas }) => {
    const name = String(de.openReceipt({ name: fuel.receipt?.name ?? "" }));
    await expect(canvas.getByRole("link", { name })).toHaveAttribute(
      "href",
      `/finances/receipts/${fuel.id}`,
    );
  }}
/>

<Story
  name="ZipLink"
  play={async ({ canvas }) => {
    const name = String(de.zipOf({ group: "Club Kabelsalat, Leipzig" }));
    const link = canvas.getByRole("link", { name });
    await expect(link).toHaveTextContent(de.zip);
    await expect(link).toHaveAttribute("href", `/finances/receipts.zip?gigId=${kabelsalat.id}`);
  }}
/>

<Story
  name="TicksOneEntry"
  args={{ onresult: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);
    const box = canvas.getByRole("checkbox", { name: tick(de.checks.booked, "Sprit") });

    await userEvent.click(box);

    await expect(box).toBeChecked();
    await expect(forms).toHaveLength(1);
    await expect(forms[0]?.get("check")).toBe("booked");
    await expect(forms[0]?.get("on")).toBe("1");
    await expect(JSON.parse(String(forms[0]?.get("items")))).toStrictEqual([
      { kind: "entry", id: fuel.id },
    ]);
    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(
        expect.stringMatching(
          new RegExp(`^${de.announce.ticked({ check: de.checks.booked, entry: "Sprit" })}`, "u"),
        ),
      ),
    );
  }}
/>

<Story
  name="AnnouncesAnEntryAsDone"
  args={{ group: groupOf(rent), onresult: fn() }}
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("checkbox", { name: tick(de.checks.booked, "Proberaum") }),
    );

    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(
        expect.stringMatching(
          new RegExp(`^${de.announce.doneAndGone({ entry: "Proberaum" })}`, "u"),
        ),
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
    const box = canvas.getByRole("checkbox", { name: tick(de.checks.booked, "Sprit") });

    await userEvent.click(box);

    await waitFor(() => expect(box).not.toBeChecked());
    await expect(args.onresult).toHaveBeenCalledWith("");
  }}
/>

<Story
  name="UnticksOneEntry"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);

    await userEvent.click(
      canvas.getByRole("checkbox", { name: tick(de.checks.filed, de.categories.fee) }),
    );

    await expect(forms[0]?.get("on")).toBeNull();
  }}
/>

<Story
  name="TicksAll"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);
    const name = String(de.tickAll({ check: de.checks.filed, group: "Club Kabelsalat, Leipzig" }));

    await userEvent.click(canvas.getByRole("button", { name }));

    await expect(forms[0]?.get("check")).toBe("filed");
    await expect(forms[0]?.get("on")).toBe("1");
    const ids = JSON.parse(String(forms[0]?.get("items"))).map((item: { id: string }) => item.id);
    await expect(ids.toSorted()).toStrictEqual([fuel.id, strings.id].toSorted());
  }}
/>

<Story
  name="ClearsAllOnceEveryEntryIsTicked"
  args={{ group: groupOf(rent), onresult: fn() }}
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    const forms = submitted(canvasElement);
    const group = String(de.band({ month: "November 2026" }));
    const name = String(de.clearAll({ check: de.checks.filed, group }));
    const trigger = canvas.getByRole("button", { name });
    await expect(trigger).toHaveTextContent(de.allClear);

    await userEvent.click(trigger);
    await expect(forms).toHaveLength(0);
    const dialog = canvas.getByRole("dialog", {
      name: String(de.clearQuestion({ check: de.checks.filed, group })),
    });
    await userEvent.click(within(dialog).getByRole("button", { name }));

    await expect(forms).toHaveLength(1);
    await expect(forms[0]?.get("check")).toBe("filed");
    await expect(forms[0]?.get("on")).toBeNull();
    await waitFor(() =>
      expect(args.onresult).toHaveBeenCalledWith(
        String(de.announce.clearedAll({ check: de.checks.filed, group })),
      ),
    );
  }}
/>

<Story
  name="BandMonth"
  args={{ group: groupOf(rent) }}
  play={async ({ canvas }) => {
    const group = String(de.band({ month: "November 2026" }));
    await expect(canvas.getByRole("heading", { level: 2, name: group })).toBeVisible();
    await expect(canvas.getByRole("link", { name: String(de.zipOf({ group })) })).toHaveAttribute(
      "href",
      "/finances/receipts.zip?month=2026-11",
    );
    await expect(
      canvas.queryByRole("button", {
        name: String(de.tickAll({ check: de.checks.settled, group })),
      }),
    ).toBeNull();
  }}
/>

<Story
  name="Tour"
  args={{ group: groupOf(...tourEntries) }}
  play={async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 2, name: "Herbsttour" });
    await expect(within(heading).getByRole("link")).toHaveAttribute(
      "href",
      `/tours/${herbst.id}#settlement`,
    );
    const headers = canvas.getAllByRole("rowheader").map((cell) => cell.textContent ?? "");
    const positions = ["Werk 2, Leipzig", "Molotow, Hamburg", de.tourGeneral].map((title) =>
      headers.findIndex((header) => header.includes(title)),
    );
    await expect(positions.every((position) => position >= 0)).toBe(true);
    await expect(positions.toSorted((a, b) => a - b)).toStrictEqual(positions);
    await expect(
      canvas.getByRole("link", { name: String(de.zipOf({ group: "Herbsttour" })) }),
    ).toHaveAttribute("href", `/finances/receipts.zip?tourId=${herbst.id}`);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: en.columns.who })).toBeVisible();
    await expect(canvas.getByText(String(en.steps({ done: "1", total: "8" })))).toBeVisible();
    await expect(canvas.getByText(en.settledLabels.refund)).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: String(en.zipOf({ group: "Club Kabelsalat, Leipzig" })) }),
    ).toHaveAttribute("href", `/finances/receipts.zip?gigId=${kabelsalat.id}`);
  }}
/>

<Story
  name="DenseOnADesktop"
  args={{ group: groupOf(fuel, strings, fee, longEntry) }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvasElement }) => {
    for (const row of canvasElement.querySelectorAll("tbody tr")) {
      await expect(row.getBoundingClientRect().height).toBeLessThan(60);
    }
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="ColumnsStayPut"
  asChild
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvasElement }) => {
    const lefts = [...canvasElement.querySelectorAll("table")].map((table) =>
      [...table.querySelectorAll("thead tr:first-child th")].map(
        (cell) => cell.getBoundingClientRect().left,
      ),
    );
    await expect(lefts).toHaveLength(2);
    await expect(lefts[1]).toStrictEqual(lefts[0]);
    await expect(spillingCells(canvasElement)).toEqual([]);
  }}
>
  <div class="flex flex-col gap-4">
    <TodoGroup group={groupOf(rent)} />
    <TodoGroup group={groupOf(fuel, strings, fee, { ...longEntry, amount: 1_000_000 })} />
  </div>
</Story>

<Story
  name="LongEntryOnAPhone"
  args={{ group: groupOf(longEntry, fuel) }}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const page = canvasElement.ownerDocument.documentElement;
    const zip = canvas.getByRole("link", { name: new RegExp(`^${de.zip}: `, "u") });
    await expect(zip).toBeVisible();
    await expect(zip).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/finances\/receipts\.zip\?gigId=/u),
    );
    await expect(overflowing(canvasElement)).toEqual([]);
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  }}
/>

<Story
  name="BandAccountExpenseStillToPay"
  args={{ group: groupOf(supportInvoice) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.settledLabels.paid)).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", {
        name: tickSettled(de.settledLabels.paid, supportInvoice.note),
      }),
    ).not.toBeChecked();
    await expect(canvas.queryByText(de.notNeeded)).toBeNull();
  }}
/>
