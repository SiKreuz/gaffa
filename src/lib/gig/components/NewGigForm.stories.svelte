<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";
  import { tick } from "svelte";

  import { addDays, formatter, todayIso } from "#lib/format.js";
  import { buildAct } from "#lib/testing/actFixtures.js";
  import { hiddenValue, posted, shownDate } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildContact, buildVenue } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import NewGigForm from "./NewGigForm.svelte";

  const de = getIntlayer("NewGigForm", "de");
  const en = getIntlayer("NewGigForm", "en");
  const stages = getIntlayer("NewGigStagePicker", "de");
  const enStages = getIntlayer("NewGigStagePicker", "en");
  const when = getIntlayer("NewGigWhen", "de");
  const after = getIntlayer("NewGigAfter", "de");
  const dates = getIntlayer("RequestDates", "de");
  const who = getIntlayer("RequestCounterpart", "de");
  const target = getIntlayer("RequestTargetSwitch", "de");
  const days = getIntlayer("FestivalDays", "de");
  const weeks = getIntlayer("FollowUpWeeks", "de");
  const summary = getIntlayer("NewGigSummary", "de");
  const shown = formatter("de");
  const gigDate = addDays(todayIso(), 60);
  const venue = buildVenue();
  const act = buildAct();
  const festival = buildFestivalSummary({
    startDate: addDays(todayIso(), 200),
    endDate: addDays(todayIso(), 202),
  });
  const later = buildFestivalSummary({
    startDate: addDays(todayIso(), 300),
    endDate: addDays(todayIso(), 301),
  });
  const past = buildFestivalSummary({
    startDate: addDays(todayIso(), -300),
    endDate: addDays(todayIso(), -299),
  });
  const booker = buildContact({ owners: [{ kind: "venue", id: venue.id }], roles: ["booker"] });
  const tour = { id: fakeId("tour"), name: faker.music.album() };
  const venueError = faker.lorem.sentence();
  const choices = {
    venues: [venue],
    acts: [act],
    festivals: [festival, later, past],
    contacts: [booker],
    tours: [tour],
    options: [],
    answerDays: 14,
    request: null,
  };

  const page: { data: { choices: typeof choices; stage: "pending"; to: "venue" } } = $state({
    data: { choices, stage: "pending", to: "venue" },
  });

  const { Story } = defineMeta({
    title: "Gig/NewGigForm",
    component: NewGigForm,
    args: {
      choices,
      stage: "pending",
      to: "venue",
    },
  });
</script>

<Story
  name="Offer from the gig list"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("radio", { name: stages.stage.pending })).toBeChecked();
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);

    await expect(canvas.getByLabelText(after.answerBy)).toHaveValue(
      shownDate(addDays(todayIso(), 14)),
    );
    await expect(canvas.getByLabelText(when.tour)).toBeVisible();
    await expect(canvas.queryByText(weeks.followUp)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.createOffers({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="Failed save keeps the date"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const date = canvas.getByLabelText(dates.dateLabel({ number: 1 }));
    await userEvent.type(date, gigDate);
    await userEvent.click(canvas.getByRole("button", { name: de.createOffers({ count: 1 }) }));
    await expect(await canvas.findByText(getIntlayer("SaveFailed", "de").notSaved)).toBeVisible();
    await expect(date).toHaveValue(shownDate(gigDate));
  }}
/>

<Story
  name="Request from Booking"
  args={{ stage: "requested" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("radio", { name: stages.stage.requested })).toBeChecked();
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(
      canvas.getByLabelText(dates.dateLabel({ number: 2 })),
      addDays(gigDate, 1),
    );

    await expect(canvas.getByText(weeks.followUp)).toBeVisible();
    await expect(canvas.queryByLabelText(when.tour)).toBeNull();
    await expect(canvas.queryByLabelText(after.answerBy)).toBeNull();
    await expect(posted(canvasElement, "dates")).toHaveLength(2);
    await expect(
      canvas.getByRole("button", { name: de.createRequests({ count: 2 }) }),
    ).toBeVisible();
  }}
/>

<Story
  name="Several offers"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(
      canvas.getByLabelText(dates.dateLabel({ number: 2 })),
      addDays(gigDate, 1),
    );

    await expect(canvas.getByRole("button", { name: de.createOffers({ count: 2 }) })).toBeVisible();
    await expect(canvas.getByText(summary.dates({ count: 2 }))).toBeVisible();
  }}
/>

<Story
  name="A fixed gig keeps one date"
  args={{ stage: "requested" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(
      canvas.getByLabelText(dates.dateLabel({ number: 2 })),
      addDays(gigDate, 1),
    );
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.confirmed }));

    await expect(posted(canvasElement, "dates")).toStrictEqual([{ date: gigDate, venueId: null }]);
    await expect(canvas.queryByRole("button", { name: dates.addDate })).toBeNull();
    await expect(canvas.getByText(when.pastHint)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.create })).toBeVisible();
  }}
/>

<Story
  name="A fixed gig in the past promises no Discord post"
  args={{ stage: "confirmed", choices: { ...choices, request: { reminderDays: null } } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(summary.next.confirmed.discord)).toBeVisible();

    const date = canvas.getByLabelText(dates.date, { exact: true });
    await userEvent.type(date, addDays(todayIso(), -30));
    await userEvent.tab();

    await expect(canvas.queryByText(summary.next.confirmed.discord)).toBeNull();
    await expect(canvas.getByText(summary.next.confirmed.calendar)).toBeVisible();
  }}
/>

<Story
  name="Support for a band"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.target.act }));

    await expect(canvas.getByRole("button", { name: who.act })).toBeVisible();
    await expect(canvas.getByLabelText(dates.venueLabel({ number: 1 }))).toBeVisible();
    await expect(canvas.getByText(summary.type.support)).toBeVisible();
  }}
/>

<Story
  name="Festival request leaves the day open"
  args={{ stage: "requested", to: "festival" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByLabelText(dates.dateLabel({ number: 1 }))).toBeNull();
    await expect(canvas.queryByRole("group", { name: days.days })).toBeNull();
    await expect(canvas.getByText(summary.dayOpen)).toBeVisible();
  }}
/>

<Story
  name="Festival offer on two days"
  args={{ to: "festival" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByLabelText(who.festival));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(festival.name), "u") }),
    );
    await userEvent.click(canvas.getByRole("button", { name: shown.date(festival.startDate) }));
    await userEvent.click(canvas.getByRole("button", { name: shown.date(festival.endDate) }));

    await expect(posted(canvasElement, "dates")).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: de.createOffers({ count: 2 }) })).toBeVisible();
  }}
/>

<Story
  name="Reloaded page data keeps the chosen counterpart"
  asChild
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.target.festival }));
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.confirmed }));

    page.data = { ...page.data, choices: { ...choices } };
    await tick();

    await expect(canvas.getByLabelText(who.festival)).toBeVisible();
    await expect(canvas.getByRole("radio", { name: stages.stage.confirmed })).toBeChecked();
  }}
>
  <NewGigForm choices={page.data.choices} stage={page.data.stage} to={page.data.to} />
</Story>

<Story
  name="No answer window"
  args={{ choices: { ...choices, answerDays: null } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);

    await expect(canvas.getByLabelText(after.answerBy)).toHaveValue("");
    await expect(canvas.getByLabelText(after.answerBy)).toHaveAccessibleDescription(after.optional);
  }}
/>

<Story
  name="Invalid"
  args={{ form: { errors: { venueId: venueError }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(who.venue)).toHaveAccessibleDescription(
      new RegExp(venueError, "u"),
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: enStages.legend })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.createOffers({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="Phone"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: stages.stage.pending })).toBeVisible();
  }}
/>

<Story
  name="Switching festivals drops the days of the first"
  args={{ to: "festival" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const pick = async (name: string) => {
      await userEvent.click(canvas.getByLabelText(who.festival));
      await userEvent.click(
        canvas.getByRole("option", { name: new RegExp(RegExp.escape(name), "u") }),
      );
    };
    await pick(festival.name);
    await userEvent.click(canvas.getByRole("button", { name: shown.date(festival.startDate) }));
    await userEvent.click(canvas.getByRole("button", { name: shown.date(festival.endDate) }));
    await pick(later.name);

    await expect(posted(canvasElement, "dates")).toStrictEqual([]);
    await expect(canvas.getByText(summary.noDate)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.createOffers({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="A fixed gig keeps the date that was filled"
  args={{ stage: "requested" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 2 })), gigDate);
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.confirmed }));

    await expect(posted(canvasElement, "dates")).toStrictEqual([{ date: gigDate, venueId: null }]);
  }}
/>

<Story
  name="A request without a date still reads as one"
  args={{ stage: "requested" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: de.createRequests({ count: 1 }) }),
    ).toBeVisible();
  }}
/>

<Story
  name="Only a fixed gig offers past festivals"
  args={{ to: "festival" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByLabelText(who.festival));
    await expect(
      canvas.queryByRole("option", { name: new RegExp(RegExp.escape(past.name), "u") }),
    ).toBeNull();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.confirmed }));
    await userEvent.click(canvas.getByLabelText(who.festival));

    await expect(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(past.name), "u") }),
    ).toBeVisible();
  }}
/>

<Story
  name="A picked answer date survives another date"
  play={async ({ canvas, userEvent }) => {
    const answer = addDays(todayIso(), 5);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), gigDate);
    const answerBy = canvas.getByLabelText(after.answerBy);
    await userEvent.clear(answerBy);
    await userEvent.type(answerBy, shownDate(answer));
    await userEvent.tab();
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(
      canvas.getByLabelText(dates.dateLabel({ number: 2 })),
      addDays(gigDate, 3),
    );

    await expect(canvas.getByLabelText(after.answerBy)).toHaveValue(shownDate(answer));
  }}
/>

<Story
  name="Follow-up weeks survive a stage switch"
  args={{ stage: "requested" }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: weeks.weeks({ count: 4 }) }));
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.pending }));
    await userEvent.click(canvas.getByRole("radio", { name: stages.stage.requested }));

    await expect(hiddenValue(canvasElement, "followUpWeeks")).toBe("4");
  }}
/>
