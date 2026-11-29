<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { fakeId } from "#lib/testing/ids.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import SeriesDeleteButton from "./SeriesDeleteButton.svelte";

  const seriesId = fakeId("rehearsalSeries");

  const de = getIntlayer("SeriesDeleteButton", "de");
  const en = getIntlayer("SeriesDeleteButton", "en");

  const series = { id: seriesId, weekday: "tue" as const, until: null };
  const rehearsal = buildRehearsal({ date: "2026-11-24", start: "19:00", end: "22:00", series });

  const { Story } = defineMeta({
    title: "Rehearsal/SeriesDeleteButton",
    component: SeriesDeleteButton,
    args: { rehearsal, series },
  });
</script>

<Story
  name="OnlyThis"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = within(canvas.getByRole("dialog", { name: de.title }));
    await expect(
      dialog.getByText(
        de.belongsTo({ when: "Di. 24.11.2026 · 19:00–22:00", series: de.every.tue }),
      ),
    ).toBeVisible();
    await expect(dialog.getByRole("radio", { name: de.onlyThis })).toBeChecked();
    await expect(dialog.getByRole("button", { name: de.delete })).toHaveAttribute(
      "formaction",
      "?/delete",
    );
  }}
/>

<Story
  name="Following"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = within(canvas.getByRole("dialog", { name: de.title }));
    const following = dialog.getByRole("radio", { name: de.following });
    await expect(following).toHaveAccessibleDescription(
      de.followingHint({ date: "Mo. 23.11.2026" }),
    );
    await userEvent.click(following);
    await expect(dialog.getByRole("button", { name: de.delete })).toHaveAttribute(
      "formaction",
      "?/endSeries",
    );
  }}
/>

<Story
  name="Cancelling"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.delete }));
    const dialog = canvas.getByRole("dialog", { name: de.title });
    await userEvent.click(within(dialog).getByRole("button", { name: de.cancel }));
    await expect(dialog).not.toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: en.delete }));
    await expect(canvas.getByRole("dialog", { name: en.title })).toBeVisible();
  }}
/>
