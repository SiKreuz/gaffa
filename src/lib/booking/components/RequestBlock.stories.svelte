<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildGigContact, buildGigRequest } from "#lib/testing/fixtures.js";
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
    },
  });
</script>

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
    await expect(canvas.getByRole("button", { name: de.close })).toBeVisible();
  }}
/>

<Story
  name="Close"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.close }));
    await expect(canvas.getByRole("dialog", { name: dialog.title })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: dialog.outcome.venueDeclined })).toBeChecked();
  }}
/>

<Story
  name="TellVenue"
  args={{ status: "declined", request: { ...request, outcome: "withdrawn" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.tellVenue)).toBeVisible();
    const told = canvas.getByRole("button", { name: de.venueTold });
    await expect(told.closest("form")).toHaveAttribute("action", "?/venueTold");
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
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
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.title })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.followedUp })).toBeNull();
    await expect(canvas.queryByRole("button", { name: de.close })).toBeNull();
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
  }}
/>
