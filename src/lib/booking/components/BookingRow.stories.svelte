<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import BookingRow from "./BookingRow.svelte";

  const today = "2027-02-10";
  const members = Array.from({ length: 5 }, () => buildMember());
  const allYes = members.map((member) => ({
    userId: member.id,
    answer: "yes" as const,
    answeredBy: null,
  }));
  const rsvp = getIntlayer("RsvpAvatars", "de");
  const answers = (yes: number, total: number) =>
    String(rsvp.showAnswers({ count: String(rsvp.inCount({ yes, total })) }));
  const requested = buildBookingOption({
    date: "2027-03-14",
    requestedAt: "2027-02-01",
    followUpOn: "2027-02-20",
    venue: { name: "Club Kantine", city: "Augsburg" },
    contact: "Tom Hirsch",
    availability: { yes: 5, answered: 5, total: 5, open: [], out: [] },
    rsvps: allYes,
    net: 800,
    tripKm: 78,
  });
  const due = { ...requested, followUpOn: "2027-02-06" };
  const stale = { ...requested, requestedAt: "2027-01-06", followUpOn: "2027-02-03" };
  const offer = buildBookingOption({
    date: "2027-03-14",
    status: "pending",
    venue: { name: "Schlachthof Süd", city: "Würzburg" },
    answerBy: "2027-02-24",
    availability: { yes: 2, answered: 3, total: 5, open: ["Lea", "Jan"], out: ["Kai"] },
    dealType: "fixedFee",
    fee: 1400,
    net: 1100,
  });

  const band = buildBookingOption({
    ...requested,
    to: "act",
    act: { id: fakeId("act"), name: "Mondfabrik" },
    venue: null,
    contact: "Mia Roth",
  });
  const bandPlaced = { ...band, venue: { name: "Zollhaus", city: "Passau" } };
  const atFestival = buildBookingOption({
    ...requested,
    to: "festival",
    festival: {
      id: fakeId("festival"),
      name: "Waldrock 2027",
      startDate: "2027-06-11",
      endDate: "2027-06-13",
    },
    date: "2027-06-11",
    openUntil: "2027-06-13",
    venue: { name: "Festplatz", city: "Lauterbach" },
  });

  const de = getIntlayer("BookingRow", "de");
  const en = getIntlayer("BookingRow", "en");
  const dialog = getIntlayer("CloseRequestDialog", "de");

  const { Story } = defineMeta({
    title: "Booking/BookingRow",
    component: BookingRow,
    args: { option: requested, today, members },
  });
</script>

<Story
  name="Festival with an open day"
  args={{ option: atFestival }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /Waldrock 2027 · Lauterbach/u })).toBeVisible();
    await expect(canvas.getByText(de.dateOpen)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.venueYes.festival })).toBeVisible();
  }}
/>

<Story
  name="Requested"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Club Kantine · Augsburg" })).toBeVisible();
    await expect(canvas.getByText("Tom Hirsch · angefragt 01.02.")).toBeVisible();
    await expect(canvas.getByText("Nachfassen am 20.02.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: answers(5, 5) })).toBeVisible();
    await expect(canvas.getByText(/^≈ 800\s€$/u)).toBeVisible();
    await expect(canvas.getByText("78 km")).toBeVisible();
    await expect(canvas.getByText(de.distance)).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: de.open })).toBeVisible();
  }}
/>

<Story
  name="Due"
  args={{ option: due }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nachfassen seit 4 Tagen fällig")).toBeVisible();
    const button = canvas.getByRole("button", { name: de.followedUp });
    const form = button.closest("form");
    await expect(form).toHaveAttribute("action", "?/followedUp");
    await expect(form?.querySelector('input[name="id"]')).toHaveValue(due.id);
  }}
/>

<Story
  name="Stale"
  args={{ option: stale }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("Seit 5 Wochen keine Antwort")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.withdraw }));
    const opened = canvas.getByRole("dialog", { name: dialog.title });
    await expect(opened).toBeVisible();
    await expect(canvas.getByRole("radio", { name: dialog.outcome.venue.withdrawn })).toBeChecked();
    await expect(opened.querySelector('input[name="id"]')).toHaveValue(stale.id);
  }}
/>

<Story
  name="Offer"
  args={{ option: offer }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.status.pending)).toBeVisible();
    await expect(canvas.getByRole("button", { name: answers(0, 5) })).toBeVisible();
    await expect(canvas.getByText("Antwort bis 24.02.")).toBeVisible();
    await expect(canvas.getByText(/^1\.400\s€ fix$/u)).toBeVisible();
  }}
/>

<Story
  name="AcceptedOffer"
  args={{
    option: {
      ...offer,
      contact: "Lea Wolf",
      requestedAt: "2027-02-01",
      venueAcceptedAt: new Date("2027-02-12T10:00:00Z"),
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Lea Wolf · Zusage am 12.02.")).toBeVisible();
  }}
/>

<Story
  name="VenueYes"
  args={{ option: due, others: [offer] }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: de.followedUp })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.venue }));
    const opened = canvas.getByRole("dialog", { name: "Club Kantine sagt zu" });
    await expect(opened).toBeVisible();
    await expect(opened.querySelector('input[name="id"]')).toHaveValue(due.id);
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 1 zurückziehen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="OfferHasNoVenueYes"
  args={{ option: offer }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.venueYes.venue })).toBeNull();
  }}
/>

<Story
  name="SomeOpen"
  args={{
    option: {
      ...requested,
      dealType: "doorDeal",
      net: 640,
      availability: { yes: 3, answered: 4, total: 5, open: ["Max"], out: ["Kai"] },
    },
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: new RegExp(String(rsvp.showAnswers({ count: ".+" })), "u"),
      }),
    ).toBeVisible();
    await expect(canvas.getByText(/^Tür ≈ 640\s€$/u)).toBeVisible();
  }}
/>

<Story
  name="NoContact"
  args={{ option: { ...requested, contact: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`${de.infoAddress} · angefragt 01.02.`)).toBeVisible();
  }}
/>

<Story
  name="Closed"
  args={{ option: { ...requested, status: "declined", outcome: "withdrawn" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.outcome.venue.withdrawn)).toBeVisible();
    await expect(
      canvas.queryAllByRole("button").filter((button) => !button.getAttribute("aria-haspopup")),
    ).toEqual([]);
    await expect(canvas.queryByRole("link", { name: de.open })).toBeNull();
  }}
/>

<Story
  name="DatePassed"
  args={{ option: { ...due, date: "2027-02-09" } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByText(/fällig|keine Antwort/u)).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.venueYes.venue })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: de.closePassed }));
    const opened = await canvas.findByRole("dialog", { name: dialog.title });
    await expect(canvas.getByRole("radio", { name: dialog.outcome.venue.noAnswer })).toBeChecked();
    await expect(opened.querySelector('input[name="id"]')).toHaveValue(due.id);
  }}
/>

<Story
  name="DatePassedViewer"
  args={{ option: { ...due, date: "2027-02-09" } }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryAllByRole("button").filter((button) => !button.getAttribute("aria-haspopup")),
    ).toEqual([]);
  }}
/>

<Story
  name="ClosedWithNote"
  args={{
    option: {
      ...requested,
      status: "declined",
      outcome: "venueDeclined",
      note: "Programm für März ist voll",
    },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.outcome.venue.venueDeclined)).toBeVisible();
    await expect(canvas.getByText("Programm für März ist voll")).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  args={{ option: due }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nachfassen seit 4 Tagen fällig")).toBeVisible();
    await expect(
      canvas.queryAllByRole("button").filter((button) => !button.getAttribute("aria-haspopup")),
    ).toEqual([]);
    await expect(canvas.queryByRole("link", { name: de.open })).toBeNull();
  }}
/>

<Story
  name="Phone"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Angefragt 01.02. · nachfassen am 20.02.")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: de.open })).toBeNull();
  }}
/>

<Story
  name="Tablet"
  globals={{ viewport: { value: "tablet" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Angefragt 01.02. · nachfassen am 20.02.")).toBeVisible();
    await expect(canvas.queryByRole("link", { name: de.open })).toBeNull();
  }}
/>

<Story
  name="PhoneOffer"
  args={{ option: offer }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Angebot · Band entscheidet · 3 von 5")).toBeVisible();
  }}
/>

<Story
  name="English"
  args={{ option: due }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Follow-up overdue by 4 days")).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.followedUp })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.venueYes.venue })).toBeVisible();
  }}
/>

<Story
  name="Band"
  args={{ option: band }}
  play={async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: `Mondfabrik ${de.support}` });
    await expect(link).toBeVisible();
    await expect(canvas.getByText(`${de.venueOpen} · Mia Roth · angefragt 01.02.`)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.act }));
    await expect(canvas.getByRole("dialog", { name: "Mondfabrik sagt zu" })).toBeVisible();
  }}
/>

<Story
  name="BandWithVenue"
  args={{ option: bandPlaced }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Zollhaus · Passau · Mia Roth · angefragt 01.02.")).toBeVisible();
  }}
/>

<Story
  name="BandDeclined"
  args={{ option: { ...band, status: "declined", outcome: "venueDeclined" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.outcome.act.venueDeclined)).toBeVisible();
  }}
/>

<Story
  name="BandEnglish"
  args={{ option: band }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.venueYes.act })).toBeVisible();
    await expect(canvas.getByText(new RegExp(`^${en.venueOpen} · Mia Roth`, "u"))).toBeVisible();
  }}
/>
