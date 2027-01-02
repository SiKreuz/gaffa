<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, spyOn, within } from "storybook/test";

  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import CalendarSubscription from "./CalendarSubscription.svelte";

  const feedUrl = "https://gigs.example.org/calendar/q7Xc2mVb9KpR4tLw8nZy1sHd.ics";
  const de = getIntlayer("CalendarSubscription", "de");
  const en = getIntlayer("CalendarSubscription", "en");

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
    await expect(canvas.getByRole("heading", { name: de.noLinkTitle })).toBeVisible();
    const create = canvas.getByRole("button", { name: de.createLink });
    await expect(create).toHaveAttribute("type", "submit");
    await expect(create.closest("form")).toHaveAttribute("action", "?/token");
  }}
/>

<Story
  name="With link"
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.yourLink)).toHaveValue(feedUrl);
    await expect(canvas.getByLabelText(de.yourLink)).toHaveAttribute("readonly");
    await expect(canvas.getByText(de.keepSecret)).toBeVisible();
    await expect(canvas.getByText(de.intro)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.openInApp })).toHaveAttribute(
      "href",
      "webcal://gigs.example.org/calendar/q7Xc2mVb9KpR4tLw8nZy1sHd.ics",
    );
    await expect(canvas.getByRole("heading", { name: de.apple })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: de.google })).toBeVisible();
  }}
/>

<Story
  name="Crew"
  parameters={asRole("crew")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.keepSecretCrew)).toBeVisible();
    await expect(canvas.queryByText(de.keepSecret)).toBeNull();
    await expect(canvas.getByText(de.introCrew)).toBeVisible();
    await expect(canvas.queryByText(de.intro)).toBeNull();
  }}
/>

<Story
  name="Copied"
  play={async ({ canvas, userEvent }) => {
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.click(canvas.getByRole("button", { name: de.copy }));
    await expect(writeText).toHaveBeenCalledWith(feedUrl);
    await expect(await canvas.findByRole("status")).toHaveTextContent(de.copied);
  }}
/>

<Story
  name="Reset"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.resetLink }));
    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveTextContent(de.resetConfirm);
    const confirm = within(dialog).getByRole("button", { name: de.resetLink });
    await expect(confirm.closest("form")).toHaveAttribute("action", "?/token");
  }}
/>

<Story
  name="No link in English"
  args={{ feedUrl: null }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.noLinkTitle })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.createLink })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByLabelText(en.yourLink)).toHaveValue(feedUrl);
    await expect(canvas.getByRole("link", { name: en.openInApp })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: en.resetTitle })).toBeVisible();
    const writeText = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.click(canvas.getByRole("button", { name: en.copy }));
    await expect(writeText).toHaveBeenCalledWith(feedUrl);
    await expect(await canvas.findByRole("status")).toHaveTextContent(en.copied);
    await userEvent.click(canvas.getByRole("button", { name: en.resetLink }));
    await expect(canvas.getByRole("dialog")).toHaveTextContent(en.resetConfirm);
  }}
/>

<Story
  name="NotSaved"
  args={{ feedUrl: null }}
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.createLink }));
    await expect(await canvas.findByText(getIntlayer("SaveFailed", "de").notSaved)).toBeVisible();
  }}
/>
