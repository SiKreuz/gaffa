<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildGigAccommodation, buildMember } from "#lib/testing/fixtures.js";
  import { buildLodging } from "#lib/testing/hospitalityFixtures.js";
  import { asRole, atPath } from "#lib/testing/roles.js";

  import AccommodationSection from "./AccommodationSection.svelte";

  const [max, lena, kim] = [buildMember(), buildMember(), buildMember()];
  const members = [max, lena, kim];
  const coming = [max.id, lena.id, kim.id];
  const friends = buildLodging({ type: "private", beds: 3, guestIds: [max.id] });
  const backstage = buildLodging({ type: "promoter", beds: 2, guestIds: [lena.id] });
  const several = buildGigAccommodation({ spots: [friends, backstage] });

  const de = getIntlayer("AccommodationSection", "de");
  const en = getIntlayer("AccommodationSection", "en");
  const form = getIntlayer("AccommodationForm", "de");
  const deSection = getIntlayer("Section", "de");
  const deForm = getIntlayer("SectionForm", "de");
  const sleep = getIntlayer("SleepHere", "de");
  const assign = getIntlayer("GuestAssign", "de");
  const forSpot = (text: string, spot: string) =>
    new RegExp(`^${text}\\W*${RegExp.escape(spot)}$`, "u");
  const gigPath = `/gigs/${faker.string.uuid()}`;
  const failure = faker.lorem.sentence();

  const { Story } = defineMeta({
    title: "Hospitality/AccommodationSection",
    component: AccommodationSection,
    args: { accommodation: several, coming, members, userId: max.id, errors: {} },
  });
</script>

<Story
  name="SeveralSpots"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: friends.name })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: backstage.name })).toBeVisible();
    await expect(canvas.getByText(String(de.unplaced({ names: kim.name })))).toBeVisible();
    await expect(canvas.getByText(String(de.mySpot({ spot: friends.name })))).toBeVisible();
    await expect(
      canvas.getByText(String(de.spotCount({ count: 2 })), { exact: false }),
    ).toBeVisible();
  }}
/>

<Story
  name="JoinsAndSwitches"
  play={async ({ canvas }) => {
    await expect(canvas.getAllByRole("status").map((status) => status.textContent)).toContain(
      String(sleep.mine),
    );
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.leave, friends.name) }),
    ).toBeEnabled();
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.switch, backstage.name) }),
    ).toBeEnabled();
  }}
/>

<Story
  name="Unplaced"
  args={{ userId: kim.id }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.join, friends.name) }),
    ).toBeEnabled();
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.join, backstage.name) }),
    ).toBeEnabled();
  }}
/>

<Story
  name="FullSpot"
  args={{
    userId: kim.id,
    accommodation: buildGigAccommodation({
      spots: [friends, { ...backstage, beds: 1 }],
    }),
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: forSpot(sleep.join, backstage.name) }),
    ).toBeNull();
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.join, friends.name) }),
    ).toBeEnabled();
  }}
/>

<Story
  name="Failed"
  args={{ errors: { _: failure } }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(failure)).toBeVisible();
  }}
/>

<Story
  name="EditorAssigns"
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: String(assign.assign({ spot: friends.name })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="LogisticsAssigns"
  parameters={atPath(gigPath, "logistics")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: String(assign.assign({ spot: friends.name })) }),
    ).toBeVisible();
  }}
/>

<Story
  name="FinanceOnly"
  parameters={atPath(gigPath, "finance")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(assign.assign({ spot: friends.name })) }),
    ).toBeNull();
  }}
/>

<Story
  name="EveryonePlaced"
  args={{
    accommodation: buildGigAccommodation({
      spots: [buildLodging({ type: "hotel", guestIds: [max.id, lena.id, kim.id] })],
    }),
  }}
  play={async ({ canvas }) => {
    await expect(canvas.queryByText(String(de.unplaced({ names: kim.name })))).toBeNull();
    await expect(canvas.getByText(de.everyonePlaced)).toBeVisible();
  }}
/>

<Story
  name="NotNeeded"
  args={{ accommodation: buildGigAccommodation({ notNeeded: true }) }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.notNeeded)).toBeVisible();
  }}
/>

<Story
  name="Editing"
  args={{ editing: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: form.need })).toBeVisible();
    await expect(canvas.getByRole("group", { name: friends.name })).toBeVisible();
  }}
/>

<Story
  name="Viewer"
  parameters={atPath(gigPath, "viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: forSpot(sleep.switch, backstage.name) }),
    ).toBeEnabled();
    await expect(
      canvas.queryByRole("button", { name: String(assign.assign({ spot: friends.name })) }),
    ).toBeNull();
  }}
/>

<Story
  name="ViewerEditing"
  args={{ editing: true }}
  parameters={atPath(gigPath, "viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: form.addSpot })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: deForm.save })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: deForm.cancel })).toBeEnabled();
    await expect(
      canvas.getAllByRole("button", { name: new RegExp(RegExp.escape(max.name), "u") }),
    ).toHaveLength(2);
    await expect(
      canvas.queryByRole("button", { name: new RegExp(RegExp.escape(lena.name), "u") }),
    ).toBeNull();
  }}
/>

<Story
  name="ViewerElsewhere"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: String(deSection.editTitle({ title: de.title })) }),
    ).toBeNull();
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: en.title })).toBeVisible();
    await expect(canvas.getByText(String(en.unplaced({ names: kim.name })))).toBeVisible();
  }}
/>
