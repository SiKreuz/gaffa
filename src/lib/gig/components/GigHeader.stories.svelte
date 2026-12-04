<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect, fn } from "storybook/test";
  import type { ComponentProps } from "svelte";

  import { formatter } from "#lib/format.js";
  import { festivalIdSchema, gigIdSchema } from "#lib/ids.js";
  import { buildAct } from "#lib/testing/actFixtures.js";
  import { buildGigBasics, buildMember, buildVenue } from "#lib/testing/fixtures.js";
  import { buildGigNeighbour } from "#lib/testing/gigFixtures.js";
  import { asRole } from "#lib/testing/roles.js";
  import { buildTourLeg } from "#lib/testing/tourFixtures.js";

  import GigHeader from "./GigHeader.svelte";
  import GigPager from "./GigPager.svelte";

  const me = buildMember();
  const basics = buildGigBasics({ date: "2026-11-21" });
  const venue = buildVenue();
  const tourLeg = buildTourLeg();
  const headliner = buildAct();
  const header = { de: getIntlayer("GigHeader", "de"), en: getIntlayer("GigHeader", "en") };

  const de = getIntlayer("GigActions", "de");
  const discord = getIntlayer("DiscordStatus", "de");
  const request = getIntlayer("DiscordRequestStatus", "de");
  const en = getIntlayer("GigActions", "en");
  const close = getIntlayer("CloseGigButton", "de");
  const festivalId = festivalIdSchema.parse("0195f0a4-7b3c-7d2e-9f10-cccccccccccc");
  const decision = getIntlayer("DecisionFooter", "de");
  const banner = getIntlayer("ClosedBanner", "de");
  const rsvp = getIntlayer("RsvpBlock", "de");

  const { Story } = defineMeta({
    title: "Gig/GigHeader",
    component: GigHeader,
    args: {
      id: gigIdSchema.parse("019a0000-0000-7000-8000-000000000000"),
      basics,
      settled: false,
      closure: null,
      venue,
      tourLeg: null,
      today: "2026-10-28",
      members: [me],
      rsvps: [],
      userId: me.id,
      editing: false,
      onedit: fn(),
    },
  });
  const tasksLabel = faker.lorem.words(2);
  const pager = getIntlayer("GigPager", "de");
  const previous = buildGigNeighbour({ date: "2026-11-14" });
  const next = buildGigNeighbour({ date: "2026-12-05" });
</script>

{#snippet withPager(args: ComponentProps<typeof GigHeader>)}
  <GigHeader {...args}>
    {#snippet pager()}<GigPager {previous} {next} />{/snippet}
  </GigHeader>
{/snippet}

{#snippet withTasks(args: ComponentProps<typeof GigHeader>)}
  <GigHeader {...args}>
    {#snippet tasks()}<button type="button">{tasksLabel}</button>{/snippet}
  </GigHeader>
{/snippet}

<Story
  name="WithTasks"
  template={withTasks}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: tasksLabel })).toBeVisible();
  }}
/>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: basics.title })).toBeVisible();
    await expect(canvas.getByText(`${venue.name}, ${venue.city}`)).toBeVisible();
    await expect(canvas.getByRole("link", { name: de.daysheet })).toBeVisible();
  }}
/>

<Story
  name="At a festival"
  args={{ festival: { id: festivalId, name: "Waldrock 2027" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Waldrock 2027" })).toHaveAttribute(
      "href",
      `/festivals/${festivalId}`,
    );
  }}
/>

<Story
  name="Support"
  args={{ headliner, venue: null }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(header.de.supportFor)).toBeVisible();
    await expect(canvas.getByRole("link", { name: headliner.name })).toHaveAttribute(
      "href",
      `/acts/${headliner.id}`,
    );
    await expect(canvas.getByText(header.de.venueOpen)).toBeVisible();
  }}
/>

<Story
  name="Support in English"
  args={{ headliner }}
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(header.en.supportFor)).toBeVisible();
    await expect(canvas.queryByText(header.en.venueOpen)).toBeNull();
  }}
/>

<Story
  name="WithPager"
  template={withPager}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: pager.label })).toBeVisible();
    await expect(canvas.getByRole("link", { name: new RegExp(pager.next) })).toHaveAttribute(
      "href",
      `/gigs/${next.id}`,
    );
  }}
/>

<Story
  name="WithPagerOnPhone"
  template={withPager}
  globals={{ viewport: { value: "mobile2" } }}
  play={async ({ canvas, canvasElement }) => {
    const nextLink = canvas.getByRole("link", { name: new RegExp(pager.next) });
    const more = canvas.getByRole("button", { name: de.more }).getBoundingClientRect();
    const link = nextLink.getBoundingClientRect();
    await expect(more.top + more.height / 2).toBeCloseTo(link.top + link.height / 2, 0);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="WithPagerOnSmallPhone"
  template={withPager}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvasElement }) => {
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="Confirmed"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: close.cancel.trigger })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: decision.confirm })).toBeNull();
  }}
/>

<Story
  name="Played"
  args={{ today: "2026-11-22" }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();
  }}
/>

<Story
  name="Pending"
  args={{ basics: { ...basics, status: "pending" } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: decision.confirm })).toBeVisible();
    await expect(canvas.getByRole("button", { name: close.decline.trigger })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();
  }}
/>

<Story
  name="Declined"
  args={{
    basics: { ...basics, status: "declined" },
    closure: { at: new Date("2026-10-20T10:00:00Z"), by: me.name, reason: "" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: banner.reopen })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: rsvp.heading })).toBeNull();
  }}
/>

<Story
  name="StatusFailed"
  args={{ statusError: "Dieser Statuswechsel ist nicht möglich." }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Dieser Statuswechsel ist nicht möglich.",
    );
  }}
/>

<Story
  name="OnTour"
  args={{ tourLeg }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: tourLeg.tour.name })).toHaveAttribute(
      "href",
      `/tours/${tourLeg.tour.id}`,
    );
  }}
/>

<Story
  name="Editing"
  play={async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.editGig }));

    await expect(args.onedit).toHaveBeenCalledOnce();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.readOnly)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: de.editGig })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Zusage" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: close.cancel.trigger })).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.readOnly)).toBeVisible();
    await expect(canvas.getByRole("link", { name: en.daysheet })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Yes" })).toBeVisible();
  }}
/>

<Story
  name="Discord reminded"
  args={{
    basics: buildGigBasics({ status: "confirmed" }),
    discordReminder: { days: 7, time: "10:00" },
    announcedAt: new Date("2026-11-14T09:00:00Z"),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("In Discord erinnert am Sa. 14.11.2026")).toBeVisible();
    await expect(canvas.getByRole("button", { name: discord.resend })).toBeVisible();
  }}
/>

<Story
  name="Discord planned"
  args={{
    basics: buildGigBasics({ status: "confirmed", date: "2099-06-20" }),
    discordReminder: { days: 3, time: "10:00" },
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Discord-Erinnerung am Mi. 17.06.2099 um 10:00")).toBeVisible();
  }}
/>

<Story
  name="Discord not set up"
  args={{ basics: buildGigBasics({ status: "confirmed" }), announcedAt: new Date() }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: discord.resend })).toBeNull();
  }}
/>

<Story
  name="Discord request unsent"
  args={{
    basics: { ...basics, status: "pending" },
    discordReminder: { days: 7, time: "10:00" },
    discordRequestPing: true,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(request.unsent)).toBeVisible();
    await expect(canvas.getByRole("button", { name: request.sendNow })).toBeVisible();
  }}
/>

<Story
  name="Discord request posted"
  args={{
    basics: { ...basics, status: "pending" },
    discordReminder: { days: 7, time: "10:00" },
    discordRequestPing: true,
    requestAnnouncedAt: new Date("2026-11-14T09:00:00Z"),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText("Anfrage gepostet am Sa. 14.11.2026")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: request.sendNow })).toBeNull();
  }}
/>

<Story
  name="Discord request pings off"
  args={{
    basics: { ...basics, status: "pending" },
    discordReminder: { days: 7, time: "10:00" },
    discordRequestPing: false,
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(request.unsent)).toBeNull();
  }}
/>

<Story
  name="Discord request for a confirmed gig"
  args={{ discordReminder: { days: 7, time: "10:00" }, discordRequestPing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(request.unsent)).toBeNull();
  }}
/>

<Story
  name="Answer reminder planned"
  args={{
    basics: buildGigBasics({ date: "2026-11-21", status: "pending", answerBy: "2026-11-20" }),
    answerReminder: { kind: "planned", on: "2026-11-18" },
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(decision.reminderPlanned({ date: formatter("de").date("2026-11-18") })),
    ).toBeVisible();
  }}
/>

<Story
  name="Answer reminder sent"
  args={{
    basics: buildGigBasics({ date: "2026-11-21", status: "pending", answerBy: "2026-11-20" }),
    answerReminder: { kind: "sent", on: "2026-11-18" },
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByText(decision.reminderSent({ date: formatter("de").date("2026-11-18") })),
    ).toBeVisible();
  }}
/>

<Story
  name="Answer reminder off"
  args={{
    basics: buildGigBasics({ date: "2026-11-21", status: "pending", answerBy: "2026-11-20" }),
    answerReminder: null,
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByText(decision.reminderPlanned({ date: formatter("de").date("2026-11-18") })),
    ).toBeNull();
  }}
/>
