<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { addDays, todayIso } from "#lib/format.js";
  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { buildContact, buildVenue } from "#lib/testing/fixtures.js";

  import NewRequestDialog from "./NewRequestDialog.svelte";

  const de = getIntlayer("NewRequestDialog", "de");
  const en = getIntlayer("NewRequestDialog", "en");
  const dates = getIntlayer("RequestDates", "de");
  const busy = addDays(todayIso(), 60);
  const free = addDays(todayIso(), 67);
  const venue = buildVenue();
  const booker = buildContact({ venueId: venue.id, name: "Jana Becker", roles: ["booker"] });
  const tech = buildContact({ venueId: venue.id, name: "Ali Tan", roles: ["tech"] });
  const elsewhere = buildContact({ name: "Zora Lind", roles: ["booker"] });
  const act = buildAct({ name: "Mondfabrik" });
  const actBooker = buildContact({
    venueId: null,
    actId: act.id,
    name: "Mia Roth",
    roles: ["booker"],
  });
  const options = [buildBookingOption({ date: busy }), buildBookingOption({ date: busy })];
  const venueError = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Booking/NewRequestDialog",
    component: NewRequestDialog,
    args: {
      open: true,
      venues: [venue],
      acts: [act],
      contacts: [tech, booker, elsewhere, actBooker],
      options,
    },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/create");
    await userEvent.type(canvas.getByLabelText(de.venue), venue.name);
    await expect(canvas.getByLabelText(de.contact)).toHaveValue(booker.id);
    const choices = within(canvas.getByLabelText(de.contact)).getAllByRole("option");
    await expect(choices.map((option) => option.textContent)).toStrictEqual([
      de.infoAddress,
      "Ali Tan · Technik",
      "Jana Becker · Booking",
    ]);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), busy);
    await expect(canvas.getByText(dates.otherOptions({ count: 2 }))).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 2 })), free);
    await expect(posted(canvasElement, "dates")).toStrictEqual([busy, free]);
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
  name="To a band"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const to = () => canvasElement.querySelector('input[type="hidden"][name="to"]');
    await expect(to()).toHaveValue("venue");
    await userEvent.click(canvas.getByRole("button", { name: de.toAct }));
    await expect(to()).toHaveValue("act");
    await expect(canvas.getByLabelText(de.act)).toHaveAttribute("name", "actName");
    await userEvent.type(canvas.getByLabelText(de.act), act.name);
    await expect(canvas.queryByText(de.newAct)).not.toBeInTheDocument();
    await expect(canvas.getByLabelText(de.contact)).toHaveValue(actBooker.id);
    const choices = within(canvas.getByLabelText(de.contact)).getAllByRole("option");
    await expect(choices.map((option) => option.textContent)).toStrictEqual([
      de.infoAddress,
      "Mia Roth · Booking",
    ]);
    const venueField = canvas.getByLabelText(de.venueOptional);
    await expect(venueField).not.toBeRequired();
    await expect(venueField).toHaveAccessibleDescription(de.venueOptionalHint);
    await expect(canvas.getByLabelText(de.name)).toHaveAccessibleDescription(
      de.nameHintAct({ band: act.name }),
    );
    await expect(canvas.getByText(dates.supportHint)).toBeVisible();
  }}
/>

<Story
  name="New band"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.toAct }));
    await userEvent.type(canvas.getByLabelText(de.act), faker.music.artist());
    await expect(canvas.getByText(de.newAct)).toBeVisible();
    await expect(within(canvas.getByLabelText(de.contact)).getAllByRole("option")).toHaveLength(1);
  }}
/>

<Story
  name="Band missing"
  args={{ form: { section: "create", errors: { actName: venueError }, values: {} } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.toAct }));
    await expect(canvas.getByLabelText(de.act)).toHaveAccessibleDescription(venueError);
  }}
/>

<Story
  name="Back to a venue"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.toAct }));
    await userEvent.click(canvas.getByRole("button", { name: de.toVenue }));
    await expect(canvas.queryByLabelText(de.act)).not.toBeInTheDocument();
    await expect(canvas.getByLabelText(de.venue)).toBeRequired();
    await expect(canvas.getByText(dates.hint)).toBeVisible();
  }}
/>

<Story
  name="Follow-up"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("button", { name: de.weeks({ count: 2 }) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("button", { name: de.weeks({ count: 4 }) }));
    await expect(posted(canvasElement, "followUpWeeks")).toBe(4);
  }}
/>

<Story
  name="New venue"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.venue), faker.company.name());
    await expect(canvas.getByText(de.newVenue)).toBeVisible();
    await expect(canvas.getByLabelText(de.contact)).toHaveValue("");
    await expect(within(canvas.getByLabelText(de.contact)).getAllByRole("option")).toHaveLength(1);
  }}
/>

<Story
  name="Saved"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await userEvent.type(canvas.getByLabelText(de.venue), venue.name);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), free);
    await userEvent.click(canvas.getByRole("button", { name: de.submit({ count: 1 }) }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Invalid"
  args={{ form: { section: "create", errors: { venueName: venueError }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.venue)).toHaveAccessibleDescription(venueError);
  }}
/>

<Story
  name="Blank date row"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.venue), venue.name);
    await userEvent.type(canvas.getByLabelText(dates.dateLabel({ number: 1 })), free);
    await userEvent.click(canvas.getByRole("button", { name: dates.addDate }));
    await expect(posted(canvasElement, "dates")).toStrictEqual([free]);
    await expect(canvas.getByRole("button", { name: de.submit({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="Contact elsewhere"
  args={{ form: { section: "create", errors: { contactId: venueError }, values: {} } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.contact)).toHaveAccessibleDescription(venueError);
  }}
/>

<Story
  name="Reopens empty"
  args={{ form: { section: "create", errors: { venueName: venueError }, values: {} } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText(de.venue), venue.name);
    await userEvent.type(canvas.getByLabelText(de.fee), "800");
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await userEvent.click(canvas.getByRole("button", { name: de.title }));
    await expect(canvas.getByLabelText(de.venue)).toHaveValue("");
    await expect(canvas.getByLabelText(de.fee)).toHaveValue("");
    await expect(canvas.getByLabelText(de.venue)).not.toHaveAccessibleDescription(venueError);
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
    await expect(canvas.getByLabelText("Contact asked")).toBeVisible();
    await expect(canvas.getByRole("option", { name: "General address" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: en.submit({ count: 1 }) })).toBeVisible();
  }}
/>

<Story
  name="English to a band"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: en.toAct }));
    await expect(canvas.getByLabelText(en.venueOptional)).toBeVisible();
    await userEvent.type(canvas.getByLabelText(en.act), "Neue Leute");
    await expect(canvas.getByText(en.newAct)).toBeVisible();
    await expect(canvas.getByLabelText(en.name)).toHaveAccessibleDescription(
      en.nameHintAct({ band: "Neue Leute" }),
    );
  }}
/>
