<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigDeal } from "#lib/testing/fixtures.js";

  import DealForm from "./DealForm.svelte";

  const de = getIntlayer("DealForm", "de");
  const en = getIntlayer("DealForm", "en");

  const { Story } = defineMeta({
    title: "Deal/DealForm",
    component: DealForm,
    args: { deal: buildGigDeal(), capacity: null, travel: 120, people: 4, errors: {} },
  });

  type Fields = Record<
    | "fee"
    | "doorPercent"
    | "rent"
    | "costs"
    | "deposit"
    | "ticketPresale"
    | "ticketDoor"
    | "expectedAttendance"
    | "presaleLinks",
    boolean
  >;

  async function expectFields(form: HTMLElement, fields: Fields) {
    await Promise.all(
      Object.entries(fields).map(async ([name, shown]) => {
        const field = form.querySelector(`[name="${name}"]`);
        await (shown ? expect(field).not.toBeNull() : expect(field).toBeNull());
      }),
    );
  }

  async function expectNoPaymentControls(form: HTMLElement) {
    await expect(form.querySelector('[name="invoiceStatus"]')).toBeNull();
    await expect(form.querySelector('[name="gemaReported"]')).toBeNull();
  }
</script>

<Story
  name="FixedFee"
  args={{ deal: buildGigDeal({ dealType: "fixedFee" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expectFields(canvasElement, {
      fee: true,
      doorPercent: false,
      rent: false,
      costs: false,
      deposit: true,
      ticketPresale: true,
      ticketDoor: true,
      expectedAttendance: false,
      presaleLinks: true,
    });
    await expect(canvas.getByRole("textbox", { name: de.feeLabel.fee })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.depositLabel.toUs })).toBeVisible();
    await expectNoPaymentControls(canvasElement);
  }}
/>

<Story
  name="WithSupportFees"
  args={{ deal: buildGigDeal({ dealType: "fixedFee", fee: 800 }), support: 150.5 }}
  play={async ({ canvas }) => {
    const calculation = canvas.getByRole("complementary");
    await expect(calculation).toHaveTextContent(new RegExp(`${de.support}\\s*− 150,5\\s€`, "u"));
    await expect(calculation).toHaveTextContent(new RegExp(`${de.net}\\s*529,5\\s€`, "u"));
  }}
/>

<Story
  name="WithoutSupportFees"
  args={{ deal: buildGigDeal({ dealType: "fixedFee", fee: 800 }) }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.support)).toBeNull();
  }}
/>

<Story
  name="DoorDeal"
  args={{ deal: buildGigDeal({ dealType: "doorDeal" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expectFields(canvasElement, {
      fee: false,
      doorPercent: true,
      rent: false,
      costs: true,
      deposit: false,
      ticketPresale: true,
      ticketDoor: true,
      expectedAttendance: true,
      presaleLinks: true,
    });
    await expect(canvas.getByRole("textbox", { name: de.costsLabel.promoter })).toBeVisible();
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
  name="Versus"
  args={{ deal: buildGigDeal({ dealType: "versus" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expectFields(canvasElement, {
      fee: true,
      doorPercent: true,
      rent: false,
      costs: true,
      deposit: true,
      ticketPresale: true,
      ticketDoor: true,
      expectedAttendance: true,
      presaleLinks: true,
    });
    await expect(canvas.getByRole("textbox", { name: de.feeLabel.guarantee })).toBeVisible();
  }}
/>

<Story
  name="VenueRental"
  args={{ deal: buildGigDeal({ dealType: "venueRental" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expectFields(canvasElement, {
      fee: false,
      doorPercent: false,
      rent: true,
      costs: true,
      deposit: true,
      ticketPresale: true,
      ticketDoor: true,
      expectedAttendance: true,
      presaleLinks: true,
    });
    await expect(canvas.getByRole("textbox", { name: de.costsLabel.own })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: de.depositLabel.toVenue })).toBeVisible();
    await expectNoPaymentControls(canvasElement);
  }}
/>

<Story
  name="Donation"
  args={{ deal: buildGigDeal({ dealType: "donation" }) }}
  play={async ({ canvas, canvasElement }) => {
    await expectFields(canvasElement, {
      fee: true,
      doorPercent: false,
      rent: false,
      costs: false,
      deposit: false,
      ticketPresale: false,
      ticketDoor: false,
      expectedAttendance: false,
      presaleLinks: false,
    });
    await expect(canvas.getByRole("textbox", { name: de.feeLabel.hat })).toBeVisible();
    await expect(canvas.getByText(de.optional)).toBeVisible();
  }}
/>

<Story
  name="Unpaid"
  args={{ deal: buildGigDeal({ dealType: "unpaid" }) }}
  play={async ({ canvasElement }) => {
    await expectFields(canvasElement, {
      fee: false,
      doorPercent: false,
      rent: false,
      costs: false,
      deposit: false,
      ticketPresale: true,
      ticketDoor: true,
      expectedAttendance: false,
      presaleLinks: true,
    });
  }}
/>

<Story
  name="SwitchToDonation"
  args={{
    deal: buildGigDeal({ dealType: "versus", fee: 300, ticketPresale: 12, expectedAttendance: 50 }),
  }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.revenue)).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.deal }), "donation");
    await expect(canvas.getByRole("textbox", { name: de.feeLabel.hat })).toHaveValue("300");
    await expect(canvas.queryByRole("textbox", { name: de.ticketPresale })).toBeNull();
    await expect(canvas.queryByText(de.revenue)).toBeNull();
  }}
/>

<Story
  name="DepositSurvivesSwitching"
  args={{ deal: buildGigDeal({ dealType: "fixedFee" }) }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: de.depositLabel.toUs }), "200");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.deal }), "doorDeal");
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: de.deal }), "fixedFee");
    await expect(canvas.getByRole("textbox", { name: de.depositLabel.toUs })).toHaveValue("200");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ deal: buildGigDeal({ dealType: "venueRental" }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.costsLabel.own })).toBeVisible();
    await expect(canvas.getByRole("textbox", { name: en.depositLabel.toVenue })).toBeVisible();
  }}
/>

<Story
  name="MaxLengths"
  play={async ({ canvas }) => {
    for (const [name, max] of [[de.notes, 5000]] as const) {
      await expect(canvas.getByRole("textbox", { name })).toHaveAttribute("maxlength", String(max));
    }
  }}
/>

<Story
  name="NotesHint"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.notes })).toHaveAccessibleDescription(
      de.notesHint,
    );
  }}
/>
