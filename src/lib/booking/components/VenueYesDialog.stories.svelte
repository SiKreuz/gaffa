<script module lang="ts">
  import { faker } from "@faker-js/faker";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";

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
  const gigId = faker.string.uuid();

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
