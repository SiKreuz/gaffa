<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import BookingFilter from "./BookingFilter.svelte";

  const counts = { all: 5, requested: 4, pending: 1, due: 2 };
  const query = { filter: "all", grouping: "venue", closed: false } as const;

  const de = getIntlayer("BookingFilter", "de");
  const en = getIntlayer("BookingFilter", "en");

  const { Story } = defineMeta({
    title: "Booking/BookingFilter",
    component: BookingFilter,
    args: { query, counts },
  });
</script>

<Story
  name="All"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: de.label })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${de.all} 5` })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Angefragt 4" })).toHaveAttribute(
      "href",
      "/booking?filter=requested&group=venue",
    );
    await expect(canvas.getByRole("link", { name: "Angebot 1" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: `${de.due} 2` })).toHaveAttribute(
      "href",
      "/booking?filter=due&group=venue",
    );
  }}
/>

<Story
  name="Due"
  args={{ query: { ...query, filter: "due" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${de.due} 2` })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }}
/>

<Story
  name="KeepsScrollAndFocus"
  play={async ({ canvas }) => {
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute("data-sveltekit-reset", "false");
    }
  }}
/>

<Story
  name="Phone"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${de.dueShort} 2` })).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: `${en.due} 2` })).toBeVisible();
  }}
/>
