<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";
  import { assert } from "vitest";
  import { userEvent as browserUserEvent } from "vitest/browser";

  import { buildAct } from "#lib/testing/actFixtures.js";
  import { hiddenValue, shownDate, submittedActions } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildGigBasics, buildVenue } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { asRole } from "#lib/testing/roles.js";

  import BasicsForm from "./BasicsForm.svelte";

  const venue = buildVenue();
  const basics = buildGigBasics({ venueId: venue.id });
  const act = buildAct();
  const support = buildGigBasics({ type: "support", headlinerId: act.id });
  const festival = buildFestivalSummary({ name: "Waldrock", startDate: "2027-06-11" });
  const atFestival = buildGigBasics({
    type: "festival",
    festivalId: festival.id,
    status: "confirmed",
  });
  const openRequest = buildGigBasics({
    type: "festival",
    festivalId: festival.id,
    status: "requested",
    date: "2027-06-11",
    openUntil: "2027-06-13",
  });
  const fixedRequest = { ...openRequest, date: "2027-06-12", openUntil: null };
  const tour = { id: fakeId("tour"), name: faker.music.songName() };
  const onTour = buildGigBasics({ tourId: tour.id });
  const picker = getIntlayer("EntityPicker", "de");
  const enums = getIntlayer("enums", "de");
  const pending = buildGigBasics({ status: "pending", date: "2027-06-12", answerBy: "2027-05-17" });

  const de = getIntlayer("BasicsForm", "de");
  const en = getIntlayer("BasicsForm", "en");
  const { validation, errors: messages } = getIntlayer("messages", "de");
  const common = getIntlayer("common", "de");

  const { Story } = defineMeta({
    title: "Gig/BasicsForm",
    component: BasicsForm,
    args: { basics, venues: [venue], acts: [act], tours: [], errors: {}, onclose: fn() },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toHaveValue(basics.title);
    await expect(canvas.getByLabelText(de.venue)).toHaveTextContent(venue.name);
    await expect(hiddenValue(canvasElement, "venueId")).toBe(venue.id);
    await expect(canvas.queryByRole("combobox", { name: common.status })).toBeNull();
    await expect(canvas.queryByLabelText(de.answerBy)).toBeNull();
  }}
/>

<Story
  name="Pending"
  args={{ basics: pending }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue(shownDate(pending.answerBy));
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(de.answerByHint);
  }}
/>

<Story
  name="PendingWithAnswerReminder"
  args={{ basics: pending, answerReminderDays: 2 }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      `${de.answerByHint} ${de.answerByReminder({ count: 2 })}`,
    );
  }}
/>

<Story
  name="PendingWithoutAnswerBy"
  args={{ basics: { ...pending, answerBy: null } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveValue("");
  }}
/>

<Story
  name="InvalidAnswerBy"
  args={{ basics: pending, errors: { answerBy: validation.afterGig } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      validation.afterGig,
    );
  }}
/>

<Story
  name="SaveCloses"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: common.save }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="EnterSaves"
  play={async ({ args, canvas, canvasElement }) => {
    const actions = submittedActions(canvasElement);
    await browserUserEvent.type(canvas.getByRole("textbox", { name: de.title }), "{Enter}");
    await expect(actions).toStrictEqual(["?/basics"]);
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="NotesReadBySoundEngineer"
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.notes)).toHaveAccessibleDescription(de.notesHint);
  }}
/>

<Story
  name="NotesTooLong"
  args={{ errors: { notes: validation.tooLong } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.notes)).toHaveAccessibleDescription(validation.tooLong);
  }}
/>

<Story
  name="Invalid"
  args={{ errors: { title: validation.titleRequired } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(validation.titleRequired)).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: de.title })).toBeDisabled();
    await expect(canvas.queryByRole("button", { name: de.deleteGig })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: en.title })).toHaveValue(basics.title);
    await expect(canvas.getByRole("option", { name: en.gigType[basics.type] })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: en.deleteGig })).toBeVisible();
  }}
/>

<Story
  name="Support"
  args={{ basics: support }}
  play={async ({ canvas, canvasElement }) => {
    const headliner = canvas.getByLabelText(de.headliner);
    await expect(headliner).toHaveTextContent(act.name);
    await expect(hiddenValue(canvasElement, "headlinerId")).toBe(act.id);
    await expect(headliner).toHaveAccessibleDescription(new RegExp(de.headlinerHint, "u"));
  }}
/>

<Story
  name="Festival"
  args={{ basics: atFestival, festivals: [festival] }}
  play={async ({ canvas, canvasElement }) => {
    const picked = canvas.getByLabelText(de.festival);
    await expect(picked).toHaveTextContent("Waldrock 2027");
    await expect(hiddenValue(canvasElement, "festivalId")).toBe(festival.id);
    await expect(picked).toHaveAccessibleDescription(new RegExp(de.festivalHint, "u"));
  }}
/>

<Story
  name="Festival request with the day open"
  args={{ basics: openRequest, festivals: [festival] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const dayOpen = canvas.getByRole("checkbox", { name: de.dayOpen });
    await expect(dayOpen).toBeChecked();
    await expect(canvas.queryByLabelText(de.date)).toBeNull();
    await expect(canvas.getByText("11.–13.06.")).toBeVisible();
    await expect(hiddenValue(canvasElement, "dayOpen")).toBe("on");
    await userEvent.click(dayOpen);
    await expect(canvas.getByLabelText(de.date)).toHaveValue(shownDate(openRequest.date));
    await expect(hiddenValue(canvasElement, "dayOpen")).toBe("");
  }}
/>

<Story
  name="Festival request opens its fixed day"
  args={{ basics: fixedRequest, festivals: [festival] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const dayOpen = canvas.getByRole("checkbox", { name: de.dayOpen });
    await expect(dayOpen).not.toBeChecked();
    await expect(canvas.getByLabelText(de.date)).toHaveValue(shownDate(fixedRequest.date));
    await userEvent.click(dayOpen);
    await expect(canvas.queryByLabelText(de.date)).toBeNull();
    await expect(hiddenValue(canvasElement, "dayOpen")).toBe("on");
  }}
/>

<Story
  name="Festival request in English"
  args={{ basics: openRequest, festivals: [festival] }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: en.dayOpen })).toBeChecked();
  }}
/>

<Story
  name="Open day needs a festival"
  args={{ basics: fixedRequest, festivals: [festival] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const festivalField = canvas
      .getByLabelText(de.festival)
      .closest<HTMLElement>("[data-slot=field]");
    assert(festivalField);
    await userEvent.click(within(festivalField).getByRole("button", { name: picker.clear }));
    await expect(canvas.queryByRole("checkbox", { name: de.dayOpen })).toBeNull();
    await expect(canvas.getByLabelText(de.date)).toHaveValue(shownDate(fixedRequest.date));
    await expect(canvasElement.querySelector("input[name=dayOpen]")).toBeNull();
  }}
/>

<Story
  name="Open day only for festival requests"
  args={{ basics: atFestival, festivals: [festival] }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("checkbox", { name: de.dayOpen })).toBeNull();
    await expect(canvasElement.querySelector("input[name=dayOpen]")).toBeNull();
  }}
/>

<Story
  name="Warns before dropping the festival"
  args={{ basics: atFestival, festivals: [festival] }}
  play={async ({ canvas, userEvent }) => {
    const type = canvas.getByRole("combobox", { name: de.type });
    await userEvent.selectOptions(type, enums.gigType.club);

    await expect(type).toHaveAccessibleDescription(de.festivalDropped);
  }}
/>

<Story
  name="Festival only for festival gigs"
  args={{ festivals: [festival] }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByLabelText(de.festival)).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.type }),
      enums.gigType.festival,
    );
    await expect(canvas.getByLabelText(de.festival)).toBeVisible();
  }}
/>

<Story
  name="Headliner only for support gigs"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByLabelText(de.headliner)).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.type }),
      enums.gigType.support,
    );
    await expect(canvas.getByLabelText(de.headliner)).toBeVisible();
    await expect(hiddenValue(canvasElement, "headlinerId")).toBe("");
  }}
/>

<Story
  name="Support in English"
  args={{ basics: support }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.headliner)).toHaveTextContent(act.name);
  }}
/>

<Story
  name="Warns before dropping the headliner"
  args={{ basics: support }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.queryByText(de.headlinerDropped)).toBeNull();
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: de.type }),
      enums.gigType.club,
    );
    await expect(canvas.getByText(de.headlinerDropped)).toBeVisible();
    await expect(canvas.queryByLabelText(de.headliner)).toBeNull();
  }}
/>

<Story
  name="Tour"
  args={{ basics: onTour, tours: [tour] }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByLabelText(de.tour)).toHaveTextContent(tour.name);
    await expect(hiddenValue(canvasElement, "tourId")).toBe(tour.id);
    const tourField = canvas.getByLabelText(de.tour).closest<HTMLElement>("[data-slot=field]");
    assert(tourField);
    await userEvent.click(within(tourField).getByRole("button", { name: picker.clear }));
    await expect(hiddenValue(canvasElement, "tourId")).toBe("");
  }}
/>

<Story
  name="DeleteRefused"
  args={{ errors: { _: messages.gigHasEntries } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(messages.gigHasEntries);
  }}
/>
