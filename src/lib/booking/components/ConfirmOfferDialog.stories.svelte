<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor, within } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";
  import { setActionResult } from "#lib/testing/forms.js";

  import ConfirmOfferDialog from "./ConfirmOfferDialog.svelte";

  const date = "2027-03-14";
  const kantine = buildBookingOption({ date, venue: { name: "Club Kantine", city: "Augsburg" } });
  const zollhaus = buildBookingOption({ date, venue: { name: "Zollhaus", city: "Passau" } });

  const de = getIntlayer("ConfirmOfferDialog", "de");
  const en = getIntlayer("ConfirmOfferDialog", "en");

  const { Story } = defineMeta({
    title: "Booking/ConfirmOfferDialog",
    component: ConfirmOfferDialog,
    args: { open: true, date, options: [kantine, zollhaus] },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas, canvasElement, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await expect(dialog.querySelector("form")).toHaveAttribute("action", "?/confirm");
    await expect(canvas.getByText(de.intro)).toBeVisible();
    await expect(posted(canvasElement, "withdraw")).toStrictEqual([kantine.id, zollhaus.id]);
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Zollhaus/u }));
    await userEvent.click(canvas.getByRole("button", { name: "Bestätigen und 1 zurückziehen" }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="NoSoundEngineer"
  args={{ engineerOpen: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.withoutEngineer)).toBeVisible();
    await expect(canvas.getByRole("button", { name: /^Bestätigen/u })).toBeEnabled();
  }}
/>

<Story
  name="NoneTicked"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Club Kantine/u }));
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Zollhaus/u }));
    await expect(canvas.getByRole("button", { name: de.confirm })).toBeVisible();
  }}
/>

<Story
  name="Cancel"
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("dialog", { name: en.title })).toBeVisible();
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
        section: "status",
        errors: { _: "Dieser Statuswechsel ist nicht möglich." },
        values: {},
      },
    });
  }}
  play={async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole("dialog");
    await userEvent.click(canvas.getByRole("button", { name: "Bestätigen und 2 zurückziehen" }));
    await waitFor(() =>
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        "Dieser Statuswechsel ist nicht möglich.",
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
