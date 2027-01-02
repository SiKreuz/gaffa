<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildGigDeal, buildPresaleLink } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import DealSection from "./DealSection.svelte";

  const de = getIntlayer("DealSection", "de");
  const en = getIntlayer("DealSection", "en");
  const deForm = getIntlayer("DealForm", "de");
  const deSection = getIntlayer("Section", "de");
  const enForm = getIntlayer("DealForm", "en");

  const link = buildPresaleLink();
  const filled = buildGigDeal({
    dealType: "fixedFee",
    fee: 800,
    ticketPresale: 15,
    deposit: 200,
    presaleLinks: [link],
    dealNotes: faker.lorem.sentence(),
  });
  const versus = buildGigDeal({
    dealType: "versus",
    fee: 300,
    doorPercent: 70,
    costs: 100,
    ticketDoor: 10,
    expectedAttendance: 80,
  });

  const { Story } = defineMeta({
    title: "Deal/DealSection",
    component: DealSection,
    args: { deal: buildGigDeal(), capacity: null, travel: 120, people: 4, errors: {} },
  });
</script>

<Story
  name="Empty"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.feeOpen)).toBeVisible();
  }}
/>

<Story
  name="Filled"
  args={{ deal: filled }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dealType.fixedFee)).toBeVisible();
    await expect(canvas.getByText(/^680\s€$/)).toBeVisible();
    await expect(
      canvas.getByText(String(de.netPerPerson({ perPerson: "170 €", people: 4 }))),
    ).toBeVisible();
    await expect(canvas.getByText(String(de.presale({ price: "15 €" })))).toBeVisible();
    await expect(
      canvas.getByText(`${de.payment.in.open} · ${de.deposit.toUs({ amount: "200 €" })}`),
    ).toBeVisible();
    await expect(canvas.queryByText(/GEMA/)).toBeNull();
    await expect(canvas.getByRole("link", { name: link.label })).toHaveAttribute("href", link.url);
    await expect(canvas.getByText(filled.dealNotes)).toBeVisible();
  }}
/>

<Story
  name="ForCrew"
  args={{ deal: filled, people: undefined }}
  parameters={asRole("crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^680\s€$/)).toBeVisible();
    await expect(canvas.getByText(de.net)).toBeVisible();
    await expect(canvas.queryByText(/p\. P\./)).toBeNull();
  }}
/>

<Story
  name="WithSupportFees"
  args={{ deal: filled, support: 200 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(/^480\s€$/)).toBeVisible();
    await expect(
      canvas.getByText(String(de.netPerPerson({ perPerson: "120 €", people: 4 }))),
    ).toBeVisible();
  }}
/>

<Story
  name="Versus"
  args={{ deal: versus }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(
        [
          de.guarantee({ fee: "300 €" }),
          de.versus({ percent: String(de.percentOfDoor({ percent: "70" })) }),
          de.afterCosts({ costs: "100 €" }),
        ].join(" "),
      ),
    ).toBeVisible();
    await expect(canvas.getByText(de.breakEven.tickets({ count: 53 }))).toBeVisible();
  }}
/>

<Story
  name="BreakEvenWithoutTravel"
  args={{
    deal: buildGigDeal({ dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 }),
    travel: null,
  }}
  play={async ({ canvas }) => {
    const hint = canvas.getByText(de.breakEven.tickets({ count: 10 })).parentElement;
    await expect(hint).toHaveTextContent(de.breakEven.covers.costs);
    await expect(hint).not.toHaveTextContent(de.breakEven.covers.costsAndTravel);
  }}
/>

<Story
  name="BreakEvenWithTravel"
  args={{
    deal: buildGigDeal({ dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 }),
    travel: 100,
  }}
  play={async ({ canvas }) => {
    const hint = canvas.getByText(de.breakEven.tickets({ count: 30 })).parentElement;
    await expect(hint).toHaveTextContent(de.breakEven.covers.costsAndTravel);
  }}
/>

<Story
  name="BreakEvenWithSupportFees"
  args={{
    deal: buildGigDeal({ dealType: "doorDeal", doorPercent: 50, costs: 100, ticketPresale: 10 }),
    travel: 100,
    support: 50,
  }}
  play={async ({ canvas }) => {
    const hint = canvas.getByText(de.breakEven.tickets({ count: 40 })).parentElement;
    await expect(hint).toHaveTextContent(de.breakEven.covers.costsTravelAndSupport);
  }}
/>

<Story
  name="NothingToCover"
  args={{
    deal: buildGigDeal({ dealType: "doorDeal", doorPercent: 70, costs: null, ticketPresale: 10 }),
    travel: null,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.breakEven.tickets({ count: 0 }))).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ deal: versus }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.dealType.versus)).toBeVisible();
    await expect(
      canvas.getByText(
        [
          en.guarantee({ fee: "€300" }),
          en.versus({ percent: String(en.percentOfDoor({ percent: "70" })) }),
          en.afterCosts({ costs: "€100" }),
        ].join(" "),
      ),
    ).toBeVisible();
    await expect(
      canvas.getByText(String(en.netPerPerson({ perPerson: "€92.5", people: 4 }))),
    ).toBeVisible();
    await expect(canvas.getByText(en.breakEven.tickets({ count: 53 }))).toBeVisible();
    await expect(canvas.getByText(en.payment.in.open)).toBeVisible();
  }}
/>

<Story
  name="PaidRent"
  args={{ deal: buildGigDeal({ dealType: "venueRental", rent: 400, invoiceStatus: "paid" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.payment.out.paid)).toBeVisible();
  }}
/>

<Story
  name="HatWithoutPayment"
  args={{ deal: buildGigDeal({ dealType: "donation", fee: 100 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.paymentLabel)).toBeNull();
  }}
/>

<Story
  name="HatWithoutAmount"
  args={{ deal: buildGigDeal({ dealType: "donation", ticketPresale: 12 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.feeOpen)).toBeNull();
    await expect(canvas.queryByText(de.tickets)).toBeNull();
  }}
/>

<Story
  name="DecimalComma"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: deForm.feeLabel.fee }), "1250,5");
    await expect(canvas.getByRole("textbox", { name: deForm.feeLabel.fee })).toHaveValue("1250,5");
    await expect(canvas.getByText(/^1\.250,5\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^1\.130,5\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^282,63\s€$/)).toBeVisible();
  }}
/>

<Story
  name="EnglishForm"
  globals={{ locale: "en" }}
  args={{ deal: buildGigDeal({ fee: 800.5 }), editing: true }}
  play={async ({ canvas, userEvent }) => {
    const fee = canvas.getByRole("textbox", { name: enForm.feeLabel.fee });
    await expect(fee).toHaveValue("800.5");
    await userEvent.clear(fee);
    await userEvent.type(fee, "1250.5");
    await expect(canvas.getByText(/^€1,250\.5$/)).toBeVisible();
    await expect(canvas.getByText(enForm.descriptions.fixedFee)).toBeVisible();
    await expect(canvas.getByRole("button", { name: enForm.addLink })).toBeVisible();
  }}
/>

<Story
  name="DoorDeal"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: deForm.deal }), "doorDeal");
    await expect(canvas.queryByRole("textbox", { name: deForm.feeLabel.fee })).toBeNull();
    await userEvent.type(canvas.getByRole("textbox", { name: deForm.doorPercent }), "70");
    await userEvent.type(canvas.getByRole("textbox", { name: deForm.ticketPresale }), "12,5");
    await userEvent.type(canvas.getByRole("textbox", { name: deForm.expectedAttendance }), "100");
    await expect(canvas.getByText(/^1\.250\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^875\s€$/)).toBeVisible();
  }}
/>

<Story
  name="PresaleLinks"
  args={{ deal: filled, editing: true }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: deForm.addLink }));
    const urls = canvas.getAllByRole("textbox", { name: deForm.url });
    const added = urls.at(-1);
    if (added) await userEvent.type(added, "https://tickets.example.org");
    await expect(posted(canvasElement, "presaleLinks")).toMatchObject([
      { label: link.label, url: link.url },
      { label: "", url: "https://tickets.example.org" },
    ]);
  }}
/>

<Story
  name="Viewer"
  args={{ deal: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>
