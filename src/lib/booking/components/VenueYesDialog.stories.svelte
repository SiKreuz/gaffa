<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { fakeId } from "#lib/testing/ids.js";

  import VenueYesDialog from "./VenueYesDialog.svelte";

  const date = "2027-03-14";
  const kantine = buildBookingOption({ date, venue: { name: "Club Kantine", city: "Augsburg" } });
  const schlachthof = buildBookingOption({
    date,
    status: "pending",
    venue: { name: "Schlachthof Süd", city: "Würzburg" },
  });
  const allIn = { yes: 5, answered: 5, total: 5, open: [], out: [] };
  const waiting = { yes: 3, answered: 3, total: 5, open: ["Max", "Lea"], out: [] };
  const gigId = fakeId("gig");

  const de = getIntlayer("VenueYesDialog", "de");
  const en = getIntlayer("VenueYesDialog", "en");

  const { Story } = defineMeta({
    title: "Booking/VenueYesDialog",
    component: VenueYesDialog,
    args: {
      open: true,
      place: { name: "Halle 7", city: "Leipzig" },
      date,
      availability: allIn,
      options: [kantine, schlachthof],
    },
  });
</script>

<Story
  name="NoSoundEngineer"
  args={{ engineerOpen: true, options: [] }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.withoutEngineer)).toBeVisible();
    await expect(canvas.getByRole("button", { name: de.submitConfirm })).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: new RegExp(de.offer, "u") }));
    await expect(canvas.queryByText(de.withoutEngineer)).toBeNull();
  }}
/>

<Story
  name="Further festival day without the picked engineer"
  args={{ date: "2027-06-11", openUntil: "2027-06-13", today: "2027-06-11", options: [] }}
  play={async ({ canvas, userEvent }) => {
    const day = (iso: string) => formatter("de").shortDay(iso);
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-11") }));
    await expect(canvas.queryByText(de.furtherDaysWithoutEngineer)).toBeNull();
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-12") }));
    await expect(canvas.getByText(de.furtherDaysWithoutEngineer)).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: new RegExp(de.offer, "u") }));
    await expect(canvas.queryByText(de.furtherDaysWithoutEngineer)).toBeNull();
  }}
/>

<Story
  name="Further festival day with a house engineer"
  args={{
    date: "2027-06-11",
    openUntil: "2027-06-13",
    today: "2027-06-11",
    options: [],
    houseEngineer: true,
  }}
  play={async ({ canvas, userEvent }) => {
    const day = (iso: string) => formatter("de").shortDay(iso);
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-11") }));
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-12") }));
    await expect(canvas.getByRole("radio", { name: de.confirm })).toBeChecked();
    await expect(canvas.queryByText(de.furtherDaysWithoutEngineer)).toBeNull();
  }}
/>

<Story
  name="Festival offering days"
  args={{
    place: { name: "Waldrock 2027", city: "Lauterbach" },
    date: "2027-06-11",
    openUntil: "2027-06-13",
    today: "2027-06-11",
    options: [
      buildBookingOption({ date: "2027-06-12", venue: { name: "Zum Löwen", city: "Kassel" } }),
    ],
  }}
  play={async ({ canvas, canvasElement, userEvent }) => {
    const day = (iso: string) => formatter("de").shortDay(iso);
    await expect(canvas.getByRole("dialog", { name: "Waldrock 2027 sagt zu" })).toBeVisible();
    await expect(posted(canvasElement, "days")).toStrictEqual([]);
    await expect(canvas.getByText(de.pickDay)).toBeVisible();

    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-11") }));
    await expect(canvas.getByText(/^1 Tag ·/u)).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-12") }));

    await expect(posted(canvasElement, "days")).toStrictEqual(["2027-06-11", "2027-06-12"]);
    await expect(canvas.getByText(de.daysChosen({ count: 2 }))).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: /^Zum Löwen/u })).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: day("2027-06-12") }));
    await expect(canvas.queryByRole("checkbox", { name: /^Zum Löwen/u })).toBeNull();
  }}
/>

<Story
  name="EveryoneIn"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: "Halle 7 sagt zu" });
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/venueYes");
    await expect(canvas.getByText("Sonntag, 14. März 2027 · Leipzig")).toBeVisible();
    await expect(canvas.getByRole("radio", { name: de.confirm })).toBeChecked();
    await expect(canvas.getByText(de.everyoneIn({ count: 5 }))).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 2 zurückziehen" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Club Kantine/u }));
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 1 zurückziehen" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: de.offer }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Als Angebot an die Band und 1 zurückziehen" }),
    );
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="Waiting"
  args={{ availability: waiting }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: de.offer })).toBeChecked();
    await expect(canvas.getByText(de.yesSoFar({ yes: 3, total: 5 }))).toBeVisible();
    await expect(canvas.getByText(de.offerHint)).toBeVisible();
    await expect(canvas.getByRole("checkbox", { name: /^Club Kantine/u })).not.toBeChecked();
    await expect(canvas.getByRole("button", { name: de.submitOffer })).toBeVisible();
  }}
/>

<Story
  name="SwitchingTicksTheDefault"
  args={{ availability: waiting }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: de.confirm }));
    await expect(canvas.getByRole("checkbox", { name: /^Club Kantine/u })).toBeChecked();
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 2 zurückziehen" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: de.offer }));
    await expect(canvas.getByRole("button", { name: de.submitOffer })).toBeVisible();
  }}
/>

<Story
  name="TouchedStaysTicked"
  args={{ availability: waiting }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Club Kantine/u }));
    await userEvent.click(canvas.getByRole("radio", { name: de.confirm }));
    await expect(canvas.getByRole("checkbox", { name: /^Schlachthof/u })).not.toBeChecked();
    await expect(
      canvas.getByRole("button", { name: "Bestätigen und 1 zurückziehen" }),
    ).toBeVisible();
  }}
/>

<Story
  name="NoMembers"
  args={{ availability: { yes: 0, answered: 0, total: 0, open: [], out: [] } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: de.offer })).toBeChecked();
    await expect(canvas.queryByText(de.everyoneIn({ count: 0 }))).toBeNull();
  }}
/>

<Story
  name="NoOtherOptions"
  args={{ options: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("group", { name: /zurückziehen/u })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: de.submitConfirm })).toBeVisible();
  }}
/>

<Story
  name="OfferWithoutOthers"
  args={{ options: [], availability: waiting }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.submitOffer })).toBeVisible();
  }}
/>

<Story
  name="ForGig"
  args={{ gigId }}
  play={async ({ canvas }) => {
    const form = canvas.getByRole("dialog").querySelector("form");
    await expect(form?.querySelector('input[type="hidden"][name="id"]')).toHaveValue(gigId);
  }}
/>

<Story
  name="Cancel"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: "Halle 7 says yes" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: en.confirm })).toBeChecked();
    await expect(canvas.getByRole("button", { name: "Confirm and withdraw 2" })).toBeVisible();
  }}
/>

<Story
  name="Failed"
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
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: "Bestätigen und 2 zurückziehen" }));
    await waitFor(() =>
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        "Diese Anfrage ist nicht mehr offen.",
      ),
    );
    await expect(dialog).toBeVisible();
  }}
/>

<Story
  name="NotSaved"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: "Bestätigen und 2 zurückziehen" }));
    await expect(
      await within(dialog).findByText(getIntlayer("SaveFailed", "de").notSaved),
    ).toBeVisible();
    await expect(dialog).toBeVisible();
  }}
/>
