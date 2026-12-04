<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import GigDecision from "./GigDecision.svelte";

  const me = buildMember();

  const decision = getIntlayer("DecisionFooter", "de");
  const banner = getIntlayer("ClosedBanner", "de");
  const rsvp = getIntlayer("RsvpBlock", "de");
  const en = getIntlayer("DecisionFooter", "en");
  const close = getIntlayer("CloseGigButton", "de");
  const confirmOffer = getIntlayer("ConfirmOfferDialog", "de");
  const request = getIntlayer("RequestBanner", "de");
  const picker = getIntlayer("AnswerByForm", "de");
  const answerByText = rsvp.answerBy({ date: formatter("de").date("2027-05-17") });

  const { Story } = defineMeta({
    title: "Gig/GigDecision",
    component: GigDecision,
    args: {
      status: "pending",
      closure: null,
      members: [me],
      rsvps: [],
      userId: me.id,
      date: "2027-06-12",
      today: "2027-05-10",
    },
  });
</script>

<Story
  name="Pending"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: rsvp.heading })).toBeVisible();
    await expect(canvas.getByRole("button", { name: decision.confirm })).toBeVisible();
  }}
/>

<Story
  name="PendingWithOtherOptions"
  args={{ otherOptions: [buildBookingOption({ date: "2027-06-12" })] }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: decision.confirm }));
    await expect(canvas.getByRole("dialog", { name: confirmOffer.title })).toBeVisible();
  }}
/>

<Story
  name="SuggestionFollowsAnswer"
  args={{ rsvps: [{ userId: me.id, answer: "yes", answeredBy: null }] }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(decision.allIn)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: rsvp.rsvpAnswer.no }));
    await expect(canvas.queryByText(decision.allIn)).toBeNull();
    await expect(canvas.getByRole("button", { name: close.decline.submit })).toBeVisible();
  }}
/>

<Story
  name="PendingWithAnswerBy"
  args={{ answerBy: "2027-05-17" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(answerByText, { exact: false })).toBeVisible();
  }}
/>

<Story
  name="Overdue"
  args={{ answerBy: "2027-05-01" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(request.overdue({ date: formatter("de").date("2027-05-01") })),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: decision.confirm })).toBeVisible();
  }}
/>

<Story
  name="Overdue, move the date"
  args={{ answerBy: "2027-05-01" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: request.moveDate }));
    await expect(canvas.getByLabelText(picker.label)).toHaveValue("01.05.2027");
  }}
/>

<Story
  name="Undecided"
  args={{ date: "2027-05-01" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(request.undecided)).toBeVisible();
    await expect(canvas.getByRole("button", { name: request.fileAsDeclined })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: decision.confirm })).toBeNull();
    await expect(canvas.queryByRole("button", { name: rsvp.changeAnswerBy })).toBeNull();
    await expect(canvas.queryByRole("button", { name: rsvp.setAnswerBy })).toBeNull();
  }}
/>

<Story
  name="Requested"
  args={{ status: "requested", answerBy: "2027-05-17" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: rsvp.heading })).toBeVisible();
    await expect(canvas.getByRole("button", { name: rsvp.rsvpAnswer.yes })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: decision.confirm })).toBeNull();
    await expect(canvas.queryByRole("button", { name: close.decline.submit })).toBeNull();
    await expect(canvas.queryByText(answerByText, { exact: false })).toBeNull();
    await expect(canvas.queryByRole("button", { name: rsvp.setAnswerBy })).toBeNull();
  }}
/>

<Story
  name="Confirmed"
  args={{ status: "confirmed", answerBy: "2027-05-17" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: rsvp.heading })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: decision.confirm })).toBeNull();
    await expect(canvas.queryByText(answerByText, { exact: false })).toBeNull();
  }}
/>

<Story
  name="Cancelled"
  args={{ status: "cancelled" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(banner.status.cancelled)).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: rsvp.heading })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: decision.confirm })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.confirm })).toBeVisible();
  }}
/>
