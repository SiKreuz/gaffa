<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, spyOn, within } from "storybook/test";

  import { asRole } from "#lib/testing/roles.js";

  import CalendarSubscription from "./CalendarSubscription.svelte";

  const feedUrl = "https://gigs.example.org/calendar/q7Xc2mVb9KpR4tLw8nZy1sHd.ics";

  const { Story } = defineMeta({
    title: "User/CalendarSubscription",
    component: CalendarSubscription,
    args: { feedUrl },
    parameters: asRole("viewer"),
  });
</script>

<Story
  name="No link"
  args={{ feedUrl: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Noch kein Abo-Link" })).toBeVisible();
    const create = canvas.getByRole("button", { name: "Abo-Link erstellen" });
    await expect(create).toHaveAttribute("type", "submit");
    await expect(create.closest("form")).toHaveAttribute("action", "?/token");
  }}
/>

<Story
  name="With link"
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText("Dein persönlicher Abo-Link")).toHaveValue(feedUrl);
    await expect(canvas.getByLabelText("Dein persönlicher Abo-Link")).toHaveAttribute("readonly");
    await expect(
      canvas.getByRole("link", { name: "Direkt in Kalender-App öffnen" }),
    ).toHaveAttribute("href", "webcal://gigs.example.org/calendar/q7Xc2mVb9KpR4tLw8nZy1sHd.ics");
    await expect(canvas.getByRole("heading", { name: "iPhone und Mac" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Google Kalender" })).toBeVisible();
  }}
/>

<Story
  name="Copied"
  play={async ({ canvas, userEvent }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.click(canvas.getByRole("button", { name: "Kopieren" }));
    await expect(writeText).toHaveBeenCalledWith(feedUrl);
    await expect(await canvas.findByRole("status")).toHaveTextContent("Link kopiert");
  }}
/>

<Story
  name="Reset"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Neuen Link erstellen" }));
    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveTextContent("Der alte Link funktioniert danach nicht mehr");
    const confirm = within(dialog).getByRole("button", { name: "Neuen Link erstellen" });
    await expect(confirm.closest("form")).toHaveAttribute("action", "?/token");
  }}
/>
