<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { buildGigContact, buildGigRequest } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import RequestBlock from "./RequestBlock.svelte";

  const today = "2026-11-20";
  const booker = buildGigContact({ roles: ["booker"] });
  const other = buildGigContact({ roles: [] });
  const request = buildGigRequest({ requestedAt: "2026-11-02", followUpOn: "2026-11-26" });
  const format = formatter("de");

  const de = getIntlayer("RequestBlock", "de");
  const en = getIntlayer("RequestBlock", "en");
  const dialog = getIntlayer("CloseRequestDialog", "de");
  const venueYes = getIntlayer("VenueYesDialog", "de");
  const followUpForm = getIntlayer("FollowUpForm", "de");
  const failed = "Diese Anfrage ist nicht mehr offen.";
  const band = { kind: "act", name: "Mondfabrik", city: "" } as const;

  const { Story } = defineMeta({
    title: "Booking/RequestBlock",
    component: RequestBlock,
    args: {
      request,
      status: "requested",
      date: "2027-03-14",
      contacts: [other, booker],
      today,
      errors: {},
      place: { kind: "venue", name: "Halle 7", city: "Leipzig" },
      availability: { yes: 5, answered: 5, total: 5, open: [], out: [] },
      options: [buildBookingOption({ date: "2027-03-14" })],
    },
  });
</script>

<Story
  name="Festival with an open day"
  args={{
    date: "2027-06-11",
    openUntil: "2027-06-13",
    place: { kind: "festival", name: "Waldrock 2027", city: "Lauterbach" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`${de.dateOpen} · 11.–13.06.`)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.venueYes.festival })).toBeVisible();
  }}
/>

<Story
  name="Requested"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    const requestedBy = `${format.date("2026-11-02")} von ${request.requestedBy ?? ""}`;
    await expect(canvas.getByText(requestedBy)).toBeVisible();
    await expect(
      canvas.getByText(`${booker.contact.name} · ${de.contactRole.booker}`),
    ).toBeVisible();
    await expect(canvas.getByText(format.date("2026-11-26"))).toBeVisible();
    await expect(canvas.queryByText(/fällig|keine Antwort/u)).toBeNull();
    const followUp = canvas.getByRole("button", { name: de.followedUp });
    await expect(followUp.closest("form")).toHaveAttribute("action", "?/followedUp");
  }}
/>

<Story
  name="VenueYes"
  play={async ({ canvas, userEvent }) => {
    const yes = canvas.getByRole("button", { name: de.venueYes.venue });
    await expect(yes.parentElement?.firstElementChild).toBe(yes);
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.venue }));
    await expect(canvas.getByRole("dialog", { name: "Halle 7 sagt zu" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 1 zurückziehen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="Due"
  args={{ request: { ...request, followUpOn: "2026-11-16" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Nachfassen seit 4 Tagen fällig")).toBeVisible();
  }}
/>

<Story
  name="DueToday"
  args={{ request: { ...request, followUpOn: today } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.dueToday)).toBeVisible();
  }}
/>

<Story
  name="Stale"
  args={{ request: { ...request, requestedAt: "2026-10-20", followUpOn: "2026-11-16" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Seit 4 Wochen keine Antwort")).toBeVisible();
  }}
/>

<Story
  name="WithoutContact"
  args={{ contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.infoAddress)).toBeVisible();
  }}
/>

<Story
  name="WithoutBooker"
  args={{ contacts: [other] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.infoAddress)).toBeVisible();
    await expect(canvas.queryByText(other.contact.name)).toBeNull();
  }}
/>

<Story
  name="DatePassed"
  args={{ date: "2026-11-19" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.venueYes.venue })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.close })).toBeVisible();
  }}
/>

<Story
  name="Close"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    await expect(canvas.getByRole("dialog", { name: dialog.title })).toBeVisible();
    await expect(
      canvas.getByRole("radio", { name: dialog.outcome.venue.venueDeclined }),
    ).toBeChecked();
  }}
/>

<Story
  name="TellVenue"
  args={{ status: "declined", request: { ...request, outcome: "withdrawn" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.tellVenue.venue)).toBeVisible();
    const told = canvas.getByRole("button", { name: de.venueTold.venue });
    await expect(told.closest("form")).toHaveAttribute("action", "?/venueTold");
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.venueYes.venue })).toBeNull();
  }}
/>

<Story
  name="WithdrawnOffer"
  args={{
    status: "declined",
    request: { ...request, requestedAt: null, requestedBy: null, outcome: "withdrawn" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.requestedOn)).toBeNull();
    await expect(canvas.getByText(de.tellVenue.venue)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.venueTold.venue })).toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { _: "Diese Anfrage ist nicht mehr offen." } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Diese Anfrage ist nicht mehr offen.",
    );
  }}
/>

<Story
  name="ChangeFollowUp"
  args={{ openUntil: "2027-03-16" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.changeFollowUp }));
    const input = canvas.getByLabelText(followUpForm.label);
    await expect(input).toHaveValue("26.11.2026");
    await userEvent.clear(input);
    await userEvent.type(input, "17.03.2027");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(canvas.queryByRole("button", { name: de.changeFollowUp })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: followUpForm.cancel }));
    await expect(canvas.queryByLabelText(followUpForm.label)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.changeFollowUp })).toHaveFocus();
  }}
/>

<Story
  name="SetFollowUp"
  args={{ request: { ...request, followUpOn: null } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.setFollowUp }));
    await expect(canvas.getByLabelText(followUpForm.label)).toHaveValue("");
  }}
/>

<Story
  name="SaveFollowUpReturnsFocus"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.changeFollowUp }));
    await userEvent.click(canvas.getByRole("button", { name: followUpForm.save }));
    await expect(canvas.queryByLabelText(followUpForm.label)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.changeFollowUp })).toHaveFocus();
  }}
/>

<Story
  name="FollowUpInvalid"
  args={{ errors: { followUpOn: failed } }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.changeFollowUp }));
    await userEvent.click(canvas.getByRole("button", { name: followUpForm.inWeeks({ count: 1 }) }));
    await userEvent.click(canvas.getByRole("button", { name: followUpForm.save }));
    await expect(canvas.getByLabelText(followUpForm.label)).toHaveValue("27.11.2026");
    await expect(canvas.getByLabelText(followUpForm.label)).toHaveAccessibleDescription(
      new RegExp(failed, "u"),
    );
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.getByText(format.date("2026-11-26"))).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.changeFollowUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.close })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.venueYes.venue })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ request: { ...request, followUpOn: "2026-11-16" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText("Follow-up overdue by 4 days")).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.followedUp })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.close })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.venueYes.venue })).toBeVisible();
  }}
/>

<Story
  name="CloseFailedReopens"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: {
        section: "request",
        errors: { _: "Diese Anfrage ist nicht mehr offen." },
        values: {},
      },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    const opened = canvas.getByRole("dialog", { name: dialog.title });
    await userEvent.click(within(opened).getByRole("button", { name: dialog.submit }));
    await waitFor(() => expect(within(opened).getByRole("alert")).toHaveTextContent(failed));
    await userEvent.click(within(opened).getByRole("button", { name: dialog.back }));
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    await expect(within(opened).queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="VenueYesFailedReopens"
  beforeEach={() => {
    setActionResult({
      type: "failure",
      status: 400,
      data: {
        section: "request",
        errors: { _: "Diese Anfrage ist nicht mehr offen." },
        values: {},
      },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.venue }));
    const opened = canvas.getByRole("dialog", { name: /sagt zu$/u });
    await userEvent.click(within(opened).getAllByRole("button").at(-1) ?? opened);
    await waitFor(() => expect(within(opened).getByRole("alert")).toHaveTextContent(failed));
    await userEvent.click(within(opened).getByRole("button", { name: venueYes.cancel }));
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.venue }));
    await expect(within(opened).queryByRole("alert")).toBeNull();
  }}
/>

<Story
  name="Band"
  args={{ place: band }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(`${booker.contact.name} · ${band.name}`)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.venueYes.act }));
    await expect(canvas.getByRole("dialog", { name: "Mondfabrik sagt zu" })).toBeVisible();
  }}
/>

<Story
  name="BandWithoutContact"
  args={{ place: band, contacts: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(`${de.infoAddress} · ${band.name}`)).toBeVisible();
  }}
/>

<Story
  name="BandClose"
  args={{ place: band }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    const radio = canvas.getByRole("radio", { name: dialog.outcome.act.venueDeclined });
    await expect(radio).toBeChecked();
    await expect(radio).toHaveAccessibleDescription(dialog.outcomeHint.venueDeclined.act);
  }}
/>

<Story
  name="BandTellVenue"
  args={{ place: band, status: "declined", request: { ...request, outcome: "withdrawn" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.tellVenue.act)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.venueTold.act })).toBeVisible();
  }}
/>

<Story
  name="BandEnglish"
  args={{ place: band }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.venueYes.act })).toBeVisible();
    await expect(canvas.getByText(`${booker.contact.name} · ${band.name}`)).toBeVisible();
  }}
/>
