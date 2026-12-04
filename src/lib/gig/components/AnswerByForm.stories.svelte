<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";

  import { formatter } from "#lib/format.js";
  import { setActionResult } from "#lib/testing/forms.js";

  import AnswerByForm from "./AnswerByForm.svelte";

  const de = getIntlayer("AnswerByForm", "de");
  const en = getIntlayer("AnswerByForm", "en");
  const invalid = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Gig/AnswerByForm",
    component: AnswerByForm,
    args: { answerBy: "2026-11-20", gigDate: "2026-12-12", today: "2026-11-15", onclose: fn() },
  });
</script>

<Story
  name="Quick picks"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText(de.label);
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("20.11.2026");
    await expect(
      canvas.getByText(de.hint({ date: formatter("de").date("2026-12-12") })),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: de.plusThreeDays }));
    await expect(input).toHaveValue("23.11.2026");
    await userEvent.click(canvas.getByRole("button", { name: de.plusWeek }));
    await expect(input).toHaveValue("30.11.2026");
    await userEvent.click(canvas.getByRole("button", { name: de.noDate }));
    await expect(input).toHaveValue("");
  }}
/>

<Story
  name="Overdue date moves from today"
  args={{ answerBy: "2026-11-01" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.plusThreeDays }));
    await expect(canvas.getByLabelText(de.label)).toHaveValue("18.11.2026");
  }}
/>

<Story
  name="Save closes"
  play={async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvasElement.querySelector("form")).toHaveAttribute("action", "?/answerBy");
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
  }}
/>
