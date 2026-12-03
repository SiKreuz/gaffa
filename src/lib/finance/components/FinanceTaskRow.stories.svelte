<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import {
    buildTodoTask,
    buildSettleGigTask,
    buildSettleTourTask,
    buildTour,
  } from "#lib/testing/financeFixtures.js";
  import { fakeId } from "#lib/testing/ids.js";

  import FinanceTaskRow from "./FinanceTaskRow.svelte";

  const de = getIntlayer("FinanceTaskRow", "de");
  const en = getIntlayer("FinanceTaskRow", "en");

  const gig = { id: fakeId("gig"), title: "Kabelsalat", date: "2026-11-20", city: "Leipzig" };
  const tour = buildTour({ name: "Ostblock 2026" });

  const { Story } = defineMeta({
    title: "Finance/FinanceTaskRow",
    component: FinanceTaskRow,
    args: { task: buildSettleGigTask(gig) },
  });
</script>

<Story
  name="Settle a gig"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.settleGig })).toHaveAttribute(
      "href",
      `/gigs/${gig.id}#settlement`,
    );
  }}
/>

<Story
  name="Settle a tour"
  args={{ task: buildSettleTourTask(tour) }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: de.settleTour({ name: "Ostblock 2026" }) }),
    ).toHaveAttribute("href", `/tours/${tour.id}#settlement`);
  }}
/>

<Story
  name="Todo"
  args={{ task: buildTodoTask(3) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: String(de.todo({ count: 3 })) })).toHaveAttribute(
      "href",
      "/finances?view=todo",
    );
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  args={{ task: buildTodoTask(1) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Open receipts: 1 item to do" })).toBeVisible();
    await expect(canvas.queryByText(en.settleGig)).toBeNull();
  }}
/>
