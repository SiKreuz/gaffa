<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn, within } from "storybook/test";

  import { gigIdSchema } from "#lib/ids.js";
  import { buildGigBasics } from "#lib/testing/fixtures.js";
  import { asRole } from "#lib/testing/roles.js";

  import GigActions from "./GigActions.svelte";

  const id = gigIdSchema.parse("019a0000-0000-7000-8000-000000000000");
  const basics = buildGigBasics({ status: "confirmed", date: "2026-11-21" });

  const de = getIntlayer("GigActions", "de");
  const en = getIntlayer("GigActions", "en");
  const close = getIntlayer("CloseGigButton", "de");

  const { Story } = defineMeta({
    title: "Gig/GigActions",
    component: GigActions,
    args: { id, basics, today: "2026-10-28", editing: false, onedit: fn() },
  });
</script>

<Story
  name="Confirmed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.daysheet })).toHaveAttribute(
      "href",
      `/gigs/${id}/daysheet`,
    );
    await expect(canvas.getByRole("button", { name: de.editGig })).toBeVisible();
    await expect(canvas.getByRole("button", { name: close.cancel.trigger })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.more })).toBeNull();
  }}
/>

<Story
  name="Pending"
  args={{ basics: { ...basics, status: "pending" } }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.readOnly)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();
  }}
/>

<Story
  name="Cancel opens the dialog"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: close.cancel.trigger }));
    await expect(canvas.getByRole("dialog", { name: close.cancel.question })).toBeVisible();
  }}
/>

<Story
  name="Mobile"
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: de.editGig })).toBeVisible();
    await expect(canvas.queryByRole("link", { name: de.daysheet })).toBeNull();
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();

    const more = canvas.getByRole("button", { name: de.more });
    await userEvent.click(more);
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: de.daysheet })).toHaveAttribute(
      "href",
      `/gigs/${id}/daysheet`,
    );

    await userEvent.click(canvas.getByRole("button", { name: de.cancelGig }));
    const dialog = canvas.getByRole("dialog", { name: close.cancel.question });
    await expect(dialog).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(within(dialog).getByRole("button", { name: close.back }));
    await expect(more).toHaveFocus();
  }}
/>

<Story
  name="Mobile while editing"
  globals={{ viewport: { value: "mobile1" } }}
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.editGig })).toBeNull();
    await expect(canvas.getByRole("button", { name: de.more })).toBeVisible();
  }}
/>

<Story
  name="Mobile pending"
  globals={{ viewport: { value: "mobile1" } }}
  args={{ basics: { ...basics, status: "pending" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.more }));
    await expect(canvas.getByRole("link", { name: de.daysheet })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.cancelGig })).toBeNull();
  }}
/>

<Story
  name="Mobile viewer"
  globals={{ viewport: { value: "mobile1" } }}
  parameters={asRole("viewer")}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(de.readOnly)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: de.more }));
    await expect(canvas.getByRole("link", { name: de.daysheet })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.cancelGig })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: en.editGig })).toBeVisible();
  }}
/>
