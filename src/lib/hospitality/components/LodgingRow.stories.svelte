<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildMember } from "#lib/testing/fixtures.js";
  import { buildLodging } from "#lib/testing/hospitalityFixtures.js";

  import LodgingRow from "./LodgingRow.svelte";

  const [max, lena] = [buildMember(), buildMember()];
  const spot = buildLodging({
    type: "private",
    beds: 3,
    checkIn: "23:30",
    breakfast: true,
    paid: true,
    guestIds: [max.id, lena.id],
  });

  const de = getIntlayer("LodgingRow", "de");
  const en = getIntlayer("LodgingRow", "en");

  const { Story } = defineMeta({
    title: "Hospitality/LodgingRow",
    component: LodgingRow,
    args: { spot, position: 0, members: [max, lena] },
  });
</script>

<Story
  name="Filled"
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("heading", { name: spot.name })).toBeVisible();
    await expect(canvas.getByText(String(de.lodgingType.private), { exact: false })).toBeVisible();
    await expect(canvas.getByRole("link", { name: spot.address })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent(spot.address)),
    );
    await expect(canvas.getByText(spot.contact)).toBeVisible();
    await expect(canvas.getByText(`${de.contact}:`)).toBeInTheDocument();
    await expect(
      canvas.getByText(String(de.arrival({ time: "23:30" })), { exact: false }),
    ).toBeVisible();
    await expect(
      canvas.getByText(String(de.sleepsHere({ names: `${max.name}, ${lena.name}` }))),
    ).toBeInTheDocument();
    await expect(canvas.getByText(String(de.places({ taken: 2, beds: 3 })))).toBeVisible();
    await expect(canvasElement.querySelectorAll("[data-slot=avatar]")).toHaveLength(3);
  }}
/>

<Story
  name="Full"
  args={{ spot: { ...spot, beds: 2 } }}
  play={async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(String(de.placesFull({ taken: 2, beds: 2 })))).toBeVisible();
    await expect(canvasElement.querySelectorAll("[data-slot=avatar]")).toHaveLength(2);
  }}
/>

<Story
  name="Bare"
  args={{
    spot: buildLodging({ type: null, name: "", address: "", contact: "", beds: null }),
    position: 1,
    members: [],
  }}
  play={async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: String(de.numbered({ number: 2 })) }),
    ).toBeVisible();
    await expect(canvas.queryByRole("link")).toBeNull();
  }}
/>

<Story
  name="TypeOnly"
  args={{ spot: buildLodging({ type: "hotel", name: "" }), members: [] }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: de.lodgingType.hotel })).toBeVisible();
    await expect(canvas.getAllByText(de.lodgingType.hotel)).toHaveLength(1);
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(String(en.lodgingType.private), { exact: false })).toBeVisible();
    await expect(canvas.getByText(String(en.places({ taken: 2, beds: 3 })))).toBeVisible();
  }}
/>
