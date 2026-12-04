<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { setActionResult } from "#lib/testing/forms.js";

  import FollowUpForm from "./FollowUpForm.svelte";

  const de = getIntlayer("FollowUpForm", "de");
  const en = getIntlayer("FollowUpForm", "en");
  const invalid = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Booking/FollowUpForm",
    component: FollowUpForm,
    args: { followUpOn: "2026-11-26", lastDay: "2026-12-20", today: "2026-11-15", onclose: fn() },
  });
</script>

<Story
  name="Quick picks"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(de.label);
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("26.11.2026");
    await expect(
      canvas.getByText(de.hint({ date: formatter("de").date("2026-12-20") })),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.inWeeks({ count: 1 }) }));
    await expect(input).toHaveValue("22.11.2026");
    await userEvent.click(canvas.getByRole("button", { name: de.inWeeks({ count: 2 }) }));
    await expect(input).toHaveValue("29.11.2026");
    await userEvent.click(canvas.getByRole("button", { name: de.inWeeks({ count: 4 }) }));
    await expect(input).toHaveValue("13.12.2026");

    await userEvent.clear(input);
    await userEvent.type(input, "21.12.2026");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await userEvent.clear(input);
    await userEvent.type(input, "14.11.2026");
    await userEvent.tab();
    await expect(input).toHaveAttribute("aria-invalid", "true");
  }}
/>

<Story
  name="Quick pick stops at the gig"
  args={{ lastDay: "2026-11-25" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.inWeeks({ count: 2 }) }));
    await expect(canvas.getByLabelText(de.label)).toHaveValue("25.11.2026");
  }}
/>

<Story
  name="Without a follow-up"
  args={{ followUpOn: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(de.label)).toHaveValue("");
  }}
/>

<Story
  name="Save closes"
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/followUpOn");
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Cancel closes"
  play={async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.cancel }));
    await expect(args.onclose).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Invalid stays open"
  args={{ error: invalid }}
  beforeEach={() => {
    setActionResult({ type: "failure", status: 400 });
  }}
  play={async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByLabelText(de.label)).toHaveAccessibleDescription(
      new RegExp(invalid, "u"),
    );
    await userEvent.click(canvas.getByRole("button", { name: de.save }));
    await expect(args.onclose).not.toHaveBeenCalled();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByLabelText(en.label)).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.inWeeks({ count: 1 }) })).toBeVisible();
  }}
/>
