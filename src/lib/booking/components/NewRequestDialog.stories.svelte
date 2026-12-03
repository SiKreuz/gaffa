<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { addDays, todayIso } from "#lib/format.js";
  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { hiddenValue, posted } from "#lib/testing/dom.js";
  import { buildFestivalSummary } from "#lib/testing/festivalFixtures.js";
  import { buildContact, buildVenue } from "#lib/testing/fixtures.js";

  import NewRequestDialog from "./NewRequestDialog.svelte";

  const de = getIntlayer("NewRequestDialog", "de");
  const en = getIntlayer("NewRequestDialog", "en");
  const who = getIntlayer("RequestCounterpart", "de");
  const enWho = getIntlayer("RequestCounterpart", "en");
  const dates = getIntlayer("RequestDates", "de");
  const enDates = getIntlayer("RequestDates", "en");
  const target = {
    de: getIntlayer("RequestTargetSwitch", "de"),
    en: getIntlayer("RequestTargetSwitch", "en"),
  };
  const weeks = getIntlayer("FollowUpWeeks", "de");
  const busy = addDays(todayIso(), 60);
  const free = addDays(todayIso(), 67);
  const venue = buildVenue();
  const quiet = buildVenue();
  const booker = buildContact({
    owners: [{ kind: "venue", id: venue.id }],
    name: "Jana Becker",
    roles: ["booker"],
  });
  const tech = buildContact({
    owners: [{ kind: "venue", id: venue.id }],
    name: "Ali Tan",
    roles: ["tech"],
  });
  const elsewhere = buildContact({ name: "Zora Lind", roles: ["booker"] });
  const act = buildAct({ name: "Mondfabrik" });
  const actBooker = buildContact({
    owners: [{ kind: "act", id: act.id }],
    name: "Mia Roth",
    roles: ["booker"],
  });
  const festival = buildFestivalSummary({
    name: "Waldrock",
    startDate: "2027-06-11",
    endDate: "2027-06-13",
  });
  const festivalBooker = buildContact({
    owners: [{ kind: "festival", id: festival.id }],
    name: "Kim Ross",
    roles: ["booker"],
  });
  const options = [buildBookingOption({ date: busy }), buildBookingOption({ date: busy })];
  const venueError = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Booking/NewRequestDialog",
    component: NewRequestDialog,
    args: {
      open: true,
      venues: [venue, quiet],
      acts: [act],
      festivals: [festival],
      contacts: [tech, booker, elsewhere, actBooker, festivalBooker],
      options,
    },
  });

  type Canvas = ReturnType<typeof within>;
  type User = { click: (element: Element) => Promise<void> };

  async function pick(canvas: Canvas, userEvent: User, label: string, option: string) {
    await userEvent.click(canvas.getByLabelText(label));
    await userEvent.click(
      canvas.getByRole("option", { name: new RegExp(RegExp.escape(option), "u") }),
    );
  }

  async function contactChoices(canvas: Canvas, userEvent: User): Promise<string[]> {
    await userEvent.click(canvas.getByLabelText(who.contact));
    const listbox = canvas.getByRole("listbox");
    return within(listbox)
      .getAllByRole("option")
      .map((option) => option.textContent.trim());
  }
</script>

<Story
  name="Default"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/create");
    await pick(canvas, userEvent, who.venue, venue.name);
    await expect(hiddenValue(canvasElement, "venueId")).toBe(venue.id);
    await expect(canvas.getByLabelText(who.contact)).toHaveTextContent("Jana Becker · Booking");
    await expect(hiddenValue(canvasElement, "contactId")).toBe(booker.id);
    await expect(await contactChoices(canvas, userEvent)).toStrictEqual([
      "Ali Tan · Technik",
      "Jana Becker · Booking",
    ]);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), busy);
    await expect(canvas.getByText(dates.otherOptions({ count: 2 }))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 2 })), free);
    await expect(posted(canvasElement, "dates")).toStrictEqual([
      { date: busy, venueId: null },
      { date: free, venueId: null },
    ]);
    await expect(canvas.queryByLabelText(dates.venueLabel({ number: 1 }))).toBeNull();
    await expect(canvas.getByRole("button", { name: de.submit({ count: 2 }) })).toBeVisible();
  }}
/>

<Story
  name="Named"
  play={async ({ canvas, userEvent }) => {
    const name = canvas.getByLabelText(de.name);
    await expect(name).toHaveAttribute("name", "title");
    await expect(name).toHaveAccessibleDescription(de.nameHint);
    await userEvent.type(name, "Kneipenfestival");
    await expect(name).toHaveValue("Kneipenfestival");
  }}
/>

<Story
  name="To a festival"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.festival }));
    await pick(canvas, userEvent, who.festival, "Waldrock 2027");

    await expect(hiddenValue(canvasElement, "festivalId")).toBe(festival.id);
    await expect(hiddenValue(canvasElement, "contactId")).toBe(festivalBooker.id);
    await expect(canvas.getByText(`${who.dateOpen} · 11.–13.06.`)).toBeVisible();
    await expect(canvas.queryByLabelText(de.name)).toBeNull();
    await expect(canvas.queryByLabelText(who.venue)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.submit({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="To a band"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const to = () => canvasElement.querySelector('input[type="hidden"][name="to"]');
    await expect(to()).toHaveValue("venue");
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.act }));
    await expect(to()).toHaveValue("act");
    await pick(canvas, userEvent, who.act, act.name);
    await expect(hiddenValue(canvasElement, "actId")).toBe(act.id);
    await expect(hiddenValue(canvasElement, "contactId")).toBe(actBooker.id);
    await expect(await contactChoices(canvas, userEvent)).toStrictEqual(["Mia Roth · Booking"]);
    await expect(canvas.queryByLabelText(who.venue)).toBeNull();
    await expect(canvas.getByLabelText(de.name)).toHaveAccessibleDescription(
      de.nameHintAct({ band: act.name }),
    );
    await expect(canvas.getByText(dates.supportHint)).toBeVisible();
  }}
/>

<Story
  name="To a band with a venue per date"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.act }));
    await pick(canvas, userEvent, who.act, act.name);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), busy);
    await pick(canvas, userEvent, dates.venueLabel({ number: 1 }), venue.name);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 2 })), free);
    await pick(canvas, userEvent, dates.venueLabel({ number: 2 }), quiet.name);
    await expect(posted(canvasElement, "dates")).toStrictEqual([
      { date: busy, venueId: venue.id },
      { date: free, venueId: quiet.id },
    ]);
    await expect(canvas.queryByText(venueError)).toBeNull();
    await expect(canvas.getByRole("button", { name: de.submit({ count: 2 }) })).toBeVisible();
  }}
/>

<Story
  name="Venue of a date gone"
  args={{ form: { section: "create", errors: { dates: venueError }, values: {} } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.act }));
    await expect(canvas.getByText(venueError)).toBeVisible();
  }}
/>

<Story
  name="Band missing"
  args={{ form: { section: "create", errors: { actId: venueError }, values: {} } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.act }));
    await expect(canvas.getByLabelText(who.act)).toHaveAccessibleDescription(
      new RegExp(venueError, "u"),
    );
  }}
/>

<Story
  name="Back to a venue"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.act }));
    await userEvent.click(canvas.getByRole("button", { name: target.de.target.venue }));
    await expect(canvas.queryByLabelText(who.act)).not.toBeInTheDocument();
    await expect(canvas.getByLabelText(who.venue)).toBeVisible();
    await expect(canvas.getByText(dates.hint)).toBeVisible();
  }}
/>

<Story
  name="Follow-up"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: weeks.weeks({ count: 2 }) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: weeks.weeks({ count: 4 }) }));
    await expect(posted(canvasElement, "followUpWeeks")).toBe(4);
  }}
/>

<Story
  name="Venue without contacts asks the general address"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await pick(canvas, userEvent, who.venue, quiet.name);
    await expect(canvas.getByLabelText(who.contact)).toHaveTextContent(who.infoAddress);
    await expect(hiddenValue(canvasElement, "contactId")).toBe("");
  }}
/>

<Story
  name="Falls back to the general address"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await pick(canvas, userEvent, who.venue, venue.name);
    await userEvent.click(canvas.getByRole("button", { name: who.contactClear }));
    await expect(canvas.getByLabelText(who.contact)).toHaveTextContent(who.infoAddress);
    await expect(hiddenValue(canvasElement, "contactId")).toBe("");
  }}
/>

<Story
  name="Saved"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await pick(canvas, userEvent, who.venue, venue.name);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), free);
    await userEvent.click(canvas.getByRole("button", { name: de.submit({ count: 1 }) }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ form: { section: "create", errors: { venueId: venueError }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(who.venue)).toHaveAccessibleDescription(
      new RegExp(venueError, "u"),
    );
  }}
/>

<Story
  name="Blank date row"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await pick(canvas, userEvent, who.venue, venue.name);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), free);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([{ date: free, venueId: null }]);
    await expect(canvas.getByRole("button", { name: de.submit({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="Contact elsewhere"
  args={{ form: { section: "create", errors: { contactId: venueError }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(who.contact)).toHaveAccessibleDescription(
      new RegExp(venueError, "u"),
    );
  }}
/>

<Story
  name="Reopens empty"
  args={{ form: { section: "create", errors: { venueId: venueError }, values: {} } }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    await pick(canvas, userEvent, who.venue, venue.name);
    await userEvent.type(canvas.getByLabelText(de.fee), "800");
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await userEvent.click(canvas.getByRole("button", { name: de.title }));
    await expect(hiddenValue(canvasElement, "venueId")).toBe("");
    await expect(canvas.getByLabelText(de.fee)).toHaveValue("");
    await expect(canvas.getByLabelText(who.venue)).not.toHaveAccessibleDescription(
      new RegExp(venueError, "u"),
    );
  }}
/>

<Story
  name="Opens from the page"
  args={{ open: false }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.title }));
    await expect(canvas.getByRole("dialog", { name: de.title })).toBeVisible();
  }}
/>

<Story
  name="Opens from a phone"
  args={{ open: false }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: de.title });
    await expect(trigger).not.toHaveTextContent(de.title);
    await userEvent.click(trigger);
    await expect(canvas.getByRole("dialog", { name: de.title })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(en.fee)).toBeVisible();
    await expect(canvas.getByLabelText(enWho.contact)).toHaveTextContent(enWho.infoAddress);
    await expect(canvas.getByRole("button", { name: en.submit({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="English to a band"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: target.en.target.act }));
    await expect(canvas.getByLabelText(enDates.venueLabel({ number: 1 }))).toBeVisible();
    await expect(canvas.getByLabelText(en.name)).toHaveAccessibleDescription(
      en.nameHintAct({ band: en.act }),
    );
    await pick(canvas, userEvent, enWho.act, act.name);
    await expect(canvas.getByLabelText(en.name)).toHaveAccessibleDescription(
      en.nameHintAct({ band: act.name }),
    );
  }}
/>
