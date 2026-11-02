<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { posted } from "#lib/testing/dom.js";
  import { buildGigDeal, buildPresaleLink } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import DealSection from "./DealSection.svelte";

  const de = getIntlayer("DealSection", "de");
  const en = getIntlayer("DealSection", "en");
  const deForm = getIntlayer("DealForm", "de");
  const enForm = getIntlayer("DealForm", "en");

  const link = buildPresaleLink({ label: "Eventim" });
  const filled = buildGigDeal({
    dealType: "fixedFee",
    fee: 800,
    ticketPresale: 15,
    deposit: 200,
    presaleLinks: [link],
    dealNotes: "Merch ohne Provision",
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
    await expect(canvas.getByText(/170\s€ p\. P\. \(4\)/)).toBeVisible();
    await expect(canvas.getByText(/^VVK 15\s€$/)).toBeVisible();
    await expect(canvas.getByText(/^Offen · 200\s€ Anzahlung$/)).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Eventim" })).toHaveAttribute("href", link.url);
    await expect(canvas.getByText("Merch ohne Provision")).toBeVisible();
  }}
/>

<Story
  name="Versus"
  args={{ deal: versus }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(/^300\s€ Garantie vs\. 70 % der Tür nach 100\s€ Kosten$/),
    ).toBeVisible();
    await expect(canvas.getByText(de.breakEven.tickets({ count: 53 }))).toBeVisible();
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
      canvas.getByText(/^€300 guarantee vs\. 70 % of the door after €100 costs$/),
    ).toBeVisible();
    await expect(canvas.getByText(/net · €92\.5 per person \(4\)/)).toBeVisible();
    await expect(canvas.getByText(en.breakEven.tickets({ count: 53 }))).toBeVisible();
    await expect(canvas.getByText(en.gemaOpen)).toBeVisible();
  }}
/>

<Story
  name="DecimalComma"
  args={{ editing: true }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: deForm.fee }), "1250,5");
    await expect(canvas.getByRole("textbox", { name: deForm.fee })).toHaveValue("1250,5");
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
    const fee = canvas.getByRole("textbox", { name: enForm.fee });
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
    await expect(canvas.queryByRole("textbox", { name: deForm.fee })).toBeNull();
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
      { label: "Eventim", url: link.url },
      { label: "", url: "https://tickets.example.org" },
    ]);
  }}
/>

<Story
  name="Viewer"
  args={{ deal: filled }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: /bearbeiten$/ })).toBeNull();
  }}
/>
