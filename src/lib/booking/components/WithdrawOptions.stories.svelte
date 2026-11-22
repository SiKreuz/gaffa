<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildBookingOption } from "#lib/testing/bookingFixtures.js";
  import { posted } from "#lib/testing/dom.js";

  import WithdrawOptions from "./WithdrawOptions.svelte";

  const date = "2027-03-14";
  const kantine = buildBookingOption({ date, venue: { name: "Club Kantine", city: "Augsburg" } });
  const schlachthof = buildBookingOption({
    date,
    status: "pending",
    venue: { name: "Schlachthof Süd", city: "Würzburg" },
  });

  const de = getIntlayer("WithdrawOptions", "de");
  const en = getIntlayer("WithdrawOptions", "en");

  const { Story } = defineMeta({
    title: "Booking/WithdrawOptions",
    component: WithdrawOptions,
    args: { date, options: [kantine, schlachthof], selected: [kantine.id, schlachthof.id] },
  });
</script>

<Story
  name="Default"
  play={async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvas.getByRole("group", { name: "Andere Optionen am 14.03. zurückziehen" }),
    ).toBeVisible();
    const kantineBox = canvas.getByRole("checkbox", {
      name: "Club Kantine · Augsburg · Angefragt",
    });
    await expect(kantineBox).toBeChecked();
    await expect(
      canvas.getByRole("checkbox", { name: "Schlachthof Süd · Würzburg · Angebot" }),
    ).toBeChecked();
    await expect(canvas.getByText(de.note)).toBeVisible();
    await expect(posted(canvasElement, "withdraw")).toStrictEqual([kantine.id, schlachthof.id]);
    await userEvent.click(kantineBox);
    await expect(kantineBox).not.toBeChecked();
    await expect(posted(canvasElement, "withdraw")).toStrictEqual([schlachthof.id]);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: /^Withdraw the other options on/u }),
    ).toBeVisible();
    await expect(canvas.getByText(en.note)).toBeVisible();
  }}
/>
