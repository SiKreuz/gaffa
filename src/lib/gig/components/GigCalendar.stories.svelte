<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, within } from "storybook/test";

  import { buildGigSummary } from "#lib/testing/fixtures.js";
  import { fakeId } from "#lib/testing/ids.js";
  import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

  import GigCalendar from "./GigCalendar.svelte";

  const tour = { id: fakeId("tour"), name: faker.music.album() };
  const titles = faker.helpers.uniqueArray(faker.music.songName, 3);
  const tourStop = buildGigSummary({
    title: titles[0],
    date: "2026-11-14",
    tour,
    departure: "12:30",
  });
  const cancelled = buildGigSummary({
    title: titles[1],
    date: "2026-11-21",
    status: "cancelled",
    showTime: "20:00",
  });
  const sameDay = buildGigSummary({
    title: titles[2],
    date: "2026-11-21",
    status: "pending",
    venue: null,
  });
  const gigs = [tourStop, cancelled, sameDay];
  const request = buildGigSummary({ date: "2026-11-27", status: "requested", venue: null });
  const rehearsal = buildRehearsal({ date: "2026-11-17", start: "19:00" });
  const cancelledRehearsal = buildRehearsal({
    date: "2026-11-24",
    start: "18:00",
    cancelled: true,
  });
  const rehearsals = [rehearsal, cancelledRehearsal];
  const weekend = buildRehearsal({
    date: "2026-11-20",
    endDate: "2026-11-22",
    start: "18:00",
    end: "16:00",
    place: "",
  });

  const longTitle = buildGigSummary({
    title: faker.lorem.words(12),
    date: "2026-11-11",
    showTime: "20:00",
    venue: { name: faker.lorem.words(6), city: faker.lorem.words(5) },
  });
  const crowded = Array.from({ length: 5 }, () =>
    buildGigSummary({ date: "2026-11-12", status: "confirmed" }),
  );
  const crowdedRehearsal = buildRehearsal({ date: "2026-11-12", start: "10:00" });

  const de = getIntlayer("GigCalendar", "de");
  const en = getIntlayer("GigCalendar", "en");

  const { Story } = defineMeta({
    title: "Gig/GigCalendar",
    component: GigCalendar,
    args: {
      gigs,
      rehearsals: [],
      month: "2026-11",
      today: "2026-10-28",
    },
  });
</script>

<Story
  name="Filled"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "November 2026" })).toBeVisible();
    const stop = canvas.getByRole("link", { name: (name) => name.includes(tourStop.title) });
    await expect(stop).toHaveAttribute("href", `/gigs/${tourStop.id}`);
    await expect(stop).toHaveTextContent("12:30");
    await expect(
      canvas.getByRole("link", { name: (name) => name.includes(sameDay.title) }),
    ).toBeVisible();
    await expect(canvas.getByRole("deletion")).toHaveTextContent(cancelled.title);
  }}
/>

<Story
  name="Request"
  globals={{ viewport: { value: "laptop" } }}
  args={{ gigs: [request] }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: `${request.title} (${de.requested})` }),
    ).toHaveAttribute("href", `/gigs/${request.id}`);
  }}
/>

<Story
  name="WithRehearsals"
  globals={{ viewport: { value: "laptop" } }}
  args={{ rehearsals }}
  play={async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: `19:00 ${de.rehearsal}` });
    await expect(link).toHaveAttribute("href", `/rehearsals#rehearsal-${rehearsal.id}`);
    const struck = canvas.getAllByRole("deletion").map((element) => element.textContent);
    await expect(struck).toContain(String(de.rehearsal));
    await expect(
      canvas.getByRole("link", { name: `18:00 ${de.rehearsal} (${de.cancelled})` }),
    ).toBeVisible();
  }}
/>

<Story
  name="MultiDayRehearsal"
  args={{ gigs: [], rehearsals: [weekend] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    const links = canvas
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === `/rehearsals#rehearsal-${weekend.id}`);
    await expect(links.map((link) => link.textContent.trim())).toStrictEqual([
      `18:00 ${de.rehearsal}`,
      String(de.rehearsal),
      String(de.rehearsal),
    ]);
  }}
/>

<Story
  name="MultiDayRehearsalOnAPhone"
  args={{ gigs: [], rehearsals: [weekend] }}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: `Samstag, 21. November 2026, ${de.rehearsalCount({ count: 1 })}`,
      }),
    );
    const list = canvas.getByRole("region", { name: "Samstag, 21. November 2026" });
    await expect(within(list).getByText("Fr 20. Nov 18:00 – So 22. Nov 16:00")).toBeVisible();
  }}
/>

<Story
  name="OnlyRehearsals"
  globals={{ viewport: { value: "mobile2" } }}
  args={{ gigs: [], rehearsals }}
  play={async ({ canvas }) => {
    const list = canvas.getByRole("region", { name: "Dienstag, 17. November 2026" });
    await expect(within(list).getByRole("link", { name: /Probe/u })).toBeVisible();
  }}
/>

<Story
  name="MobileRehearsal"
  globals={{ viewport: { value: "mobile2" } }}
  args={{ rehearsals }}
  play={async ({ canvas, userEvent }) => {
    const day = canvas.getByRole("button", {
      name: `Dienstag, 17. November 2026, ${de.rehearsalCount({ count: 1 })}`,
    });
    await userEvent.click(day);
    const list = canvas.getByRole("region", { name: "Dienstag, 17. November 2026" });
    await expect(within(list).getByRole("link", { name: /Probe/u })).toHaveAttribute(
      "href",
      `/rehearsals#rehearsal-${rehearsal.id}`,
    );
  }}
/>

<Story
  name="Month navigation"
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: de.previousMonth })).toHaveAttribute(
      "href",
      "/calendar?month=2026-10",
    );
    await expect(canvas.getByRole("link", { name: de.nextMonth })).toHaveAttribute(
      "href",
      "/calendar?month=2026-12",
    );
    await expect(canvas.getByRole("link", { name: de.today })).toHaveAttribute("href", "/calendar");
    for (const name of [de.previousMonth, de.nextMonth, de.today]) {
      const link = canvas.getByRole("link", { name });
      await expect(link).toHaveAttribute("data-sveltekit-noscroll");
      await expect(link).toHaveAttribute("data-sveltekit-keepfocus");
    }
  }}
/>

<Story
  name="Empty"
  globals={{ viewport: { value: "laptop" } }}
  args={{ gigs: [], rehearsals: [], month: "2026-10" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Oktober 2026" })).toBeVisible();
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(7);
    await expect(canvas.getAllByRole("link")).toHaveLength(3);
    await expect(canvas.getByRole("cell", { current: "date" })).toHaveTextContent("28");
  }}
/>

<Story
  name="Mobile"
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, userEvent }) => {
    const day = canvas.getByRole("button", { name: /^Samstag, 14\. November 2026, 1 Gig$/ });
    await userEvent.click(day);
    await expect(day).toHaveAttribute("aria-pressed", "true");
    const list = canvas.getByRole("region", { name: "Samstag, 14. November 2026" });
    await expect(
      within(list).getByRole("link", { name: (name) => name.includes(tourStop.title) }),
    ).toBeVisible();
    await expect(within(list).getByText(/Abfahrt 12:30/)).toBeVisible();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en", viewport: { value: "mobile2" } }}
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: "November 2026" })).toBeVisible();
    const day = canvas.getByRole("button", { name: "Saturday, November 21, 2026, 2 gigs" });
    await userEvent.click(canvas.getByRole("button", { name: /^Saturday, November 14, 2026/ }));
    const list = canvas.getByRole("region", { name: "Saturday, November 14, 2026" });
    await expect(within(list).getByText(/Departure 12:30/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sunday, November 1, 2026" }));
    await expect(canvas.getByText(en.noGigs)).toBeVisible();
    await expect(day).toBeVisible();
  }}
/>

<Story
  name="EnglishOnALaptop"
  args={{ gigs: crowded }}
  globals={{ locale: "en", viewport: { value: "laptop" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: "Mon" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: en.more({ count: 3 }) })).toBeVisible();
  }}
/>

<Story
  name="CityUnderTheTitle"
  args={{ gigs: [longTitle] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole("link", { name: (name) => name.includes(longTitle.title) });
    const city = within(link).getByText(longTitle.venue?.city ?? "");
    const title = within(link).getByText(longTitle.title, { exact: false });
    await expect(city).toBeVisible();
    await expect(city.getBoundingClientRect().top).toBeGreaterThan(
      title.getBoundingClientRect().top,
    );
    await expect(link.getBoundingClientRect().height).toBeLessThan(44);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="FullDay"
  args={{ gigs: crowded, rehearsals: [crowdedRehearsal] }}
  globals={{ viewport: { value: "laptop" } }}
  play={async ({ canvas, userEvent }) => {
    const inDay = () =>
      canvas
        .getAllByRole("link")
        .filter(
          (link) =>
            crowded.some((gig) => link.getAttribute("href") === `/gigs/${gig.id}`) ||
            link.getAttribute("href") === `/rehearsals#rehearsal-${crowdedRehearsal.id}`,
        );
    await expect(inDay()).toHaveLength(2);
    const more = canvas.getByRole("button", { name: de.more({ count: 4 }) });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more);
    await expect(inDay()).toHaveLength(6);
    const less = canvas.getByRole("button", { name: de.less });
    await expect(less).toHaveAttribute("aria-expanded", "true");
    await expect(less).toHaveFocus();
    await userEvent.click(less);
    await expect(inDay()).toHaveLength(2);
  }}
/>
