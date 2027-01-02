<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildMember } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import RsvpBlock from "./RsvpBlock.svelte";

  const me = buildMember({ name: "Lena Vogt" });
  const yes = buildMember({ name: "Jonas Berg" });
  const no = buildMember({ name: "Ana Ruiz" });
  const open = buildMember({ name: "Tom Weber" });
  const members = [me, yes, no, open];
  const rsvps = [
    { userId: yes.id, answer: "yes" as const, answeredBy: null },
    { userId: no.id, answer: "no" as const, answeredBy: null },
  ];
  const admin = asRole("admin");
  const adminName = admin.page.data.user.name;
  const booking = asRole("booking");
  const bookingName = booking.page.data.user.name;

  const de = getIntlayer("RsvpBlock", "de");
  const en = getIntlayer("RsvpBlock", "en");
  const avatars = getIntlayer("RsvpAvatars", "de");
  const avatarsEn = getIntlayer("RsvpAvatars", "en");
  const answersButton = (inCount: number) => ({
    name: avatars.showAnswers({ count: avatars.inCount({ yes: inCount, total: 4 }) }),
  });
  const picker = getIntlayer("AnswerByForm", "de");
  const request = { gigDate: "2027-06-12", today: "2027-05-10" };

  const { Story } = defineMeta({
    title: "Gig/RsvpBlock",
    component: RsvpBlock,
    args: { members, rsvps, userId: me.id },
  });
</script>

<Story
  name="Open"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.no })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByRole("button", answersButton(1))).toBeVisible();
  }}
/>

<Story
  name="Answer by"
  args={{ answerBy: "2027-05-17" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(de.answerBy({ date: formatter("de").date("2027-05-17") }), {
        exact: false,
      }),
    ).toBeVisible();
  }}
/>

<Story
  name="Change answer date"
  args={{ answerBy: "2027-05-17", request }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.changeAnswerBy }));
    await expect(canvas.getByLabelText(picker.label)).toHaveValue("17.05.2027");
    await userEvent.click(canvas.getByRole("button", { name: picker.cancel }));
    await expect(canvas.queryByLabelText(picker.label)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.changeAnswerBy })).toHaveFocus();
  }}
/>

<Story
  name="Set an answer date"
  args={{ request }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.setAnswerBy }));
    await expect(canvas.getByLabelText(picker.label)).toHaveValue("");
  }}
/>

<Story
  name="Answer date as viewer"
  args={{ answerBy: "2027-05-17", request }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(de.answerBy({ date: formatter("de").date("2027-05-17") }), {
        exact: false,
      }),
    ).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.changeAnswerBy })).toBeNull();
  }}
/>

<Story
  name="Without answer-by date"
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(de.answerBy({ date: "" }), { exact: false })).toBeNull();
  }}
/>

<Story
  name="Answering"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.rsvpAnswer.yes }));

    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", answersButton(2))).toBeVisible();
  }}
/>

<Story
  name="AnswerRejected"
  args={{ error: "Der Gig ist abgelehnt oder abgesagt." }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.rsvpAnswer.yes }));

    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Der Gig ist abgelehnt oder abgesagt.",
    );
  }}
/>

<Story
  name="Answered"
  args={{ rsvps: [...rsvps, { userId: me.id, answer: "no", answeredBy: null }] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.no })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }}
/>

<Story
  name="Without booking"
  parameters={asRole("logistics", "finance")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.editAnswers })).toBeNull();
  }}
/>

<Story
  name="Booking answers for a member"
  parameters={booking}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editAnswers }));
    const row = within(canvas.getByRole("group", { name: open.name }));

    await userEvent.click(row.getByRole("button", { name: de.rsvpAnswer.yes }));

    await expect(row.getByRole("button", { name: de.rsvpAnswer.yes })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByText(de.answeredBy({ name: bookingName }))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.done }));
    await expect(canvas.getByRole("button", answersButton(2))).toBeVisible();
  }}
/>

<Story
  name="Admin resets an answer"
  parameters={admin}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editAnswers }));
    const row = within(canvas.getByRole("group", { name: yes.name }));

    await userEvent.click(row.getByRole("button", { name: de.openChoice }));

    await expect(row.getByRole("button", { name: de.openChoice })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: de.done }));
    await expect(canvas.getByRole("button", answersButton(0))).toBeVisible();
  }}
/>

<Story
  name="Admin finishes editing"
  parameters={admin}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editAnswers }));
    await expect(canvas.getByRole("group", { name: no.name })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.done }));

    await expect(canvas.queryByRole("group", { name: no.name })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.editAnswers })).toHaveFocus();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.rsvpAnswer.yes })).toBeEnabled();
  }}
/>

<Story
  name="Roster"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", answersButton(1)));
    const dialog = within(await canvas.findByRole("dialog", { name: de.answers }));
    const roster = within(dialog.getByRole("list", { name: avatars.answers }));
    await expect(roster.getByText(yes.name).closest("li")).toHaveTextContent(
      avatars.rsvpAnswer.yes,
    );
    await expect(roster.getByText(no.name).closest("li")).toHaveTextContent(avatars.rsvpAnswer.no);
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(avatars.open);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ answerBy: "2027-05-17" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: en.heading })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.rsvpAnswer.yes })).toBeVisible();
    await expect(
      canvas.getByText(en.answerBy({ date: formatter("en").date("2027-05-17") }), {
        exact: false,
      }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", {
        name: avatarsEn.showAnswers({ count: avatarsEn.inCount({ yes: 1, total: 4 }) }),
      }),
    );
    const dialog = within(await canvas.findByRole("dialog", { name: en.answers }));
    const roster = within(dialog.getByRole("list", { name: avatarsEn.answers }));
    await expect(roster.getByText(open.name).closest("li")).toHaveTextContent(avatarsEn.open);
  }}
/>

<Story
  name="English admin"
  globals={{ locale: "en" }}
  parameters={admin}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: en.editAnswers }));

    const row = within(canvas.getByRole("group", { name: me.name }));
    await expect(row.getByRole("button", { name: en.openChoice })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(canvas.getByRole("button", { name: en.done })).toBeVisible();
  }}
/>

<Story
  name="NotSavedTakesTheAnswerBack"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const yesButton = canvas.getByRole("button", { name: de.rsvpAnswer.yes });
    await userEvent.click(yesButton);
    await waitFor(() => expect(yesButton).toHaveAttribute("aria-pressed", "false"));
    await expect(canvas.getByRole("button", answersButton(1))).toBeVisible();
  }}
/>
