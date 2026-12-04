<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { hiddenValue } from "#lib/testing/dom.js";

  import NewGigAfter from "./NewGigAfter.svelte";

  const de = getIntlayer("NewGigAfter", "de");
  const en = getIntlayer("NewGigAfter", "en");
  const weeks = getIntlayer("FollowUpWeeks", "de");

  const { Story } = defineMeta({
    title: "Gig/NewGigAfter",
    component: NewGigAfter,
    args: { stage: "requested", answerDays: 14, answerBy: "", first: "", errors: {} },
  });
</script>

<Story
  name="Request follows up"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: de.title.requested })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: weeks.weeks({ count: 4 }) }));

    await expect(hiddenValue(canvasElement, "followUpWeeks")).toBe("4");
    await expect(canvas.queryByLabelText(de.answerBy)).toBeNull();
  }}
/>

<Story
  name="Offer asks the band"
  args={{ stage: "pending" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.answerBy)).toHaveAccessibleDescription(
      de.answerDaysHint({ count: 14 }),
    );
    await expect(canvas.queryByText(weeks.followUp)).toBeNull();
  }}
/>

<Story
  name="Fixed gig takes a note"
  args={{ stage: "confirmed" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.note)).toBeVisible();
    await expect(canvas.queryByLabelText(de.answerBy)).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title.requested })).toBeVisible();
  }}
/>
