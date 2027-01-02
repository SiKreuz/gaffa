<script module lang="ts">
  import { faker } from "@faker-js/faker/locale/en";
  import { overflowing } from "@gaffa/ui/overflow.js";
  import { defineMeta } from "@storybook/sveltekit";
  import { getIntlayer } from "intlayer";
  import { expect, waitFor } from "storybook/test";

  import { buildCar, buildMember } from "#lib/testing/fixtures.js";
  import { setActionResult } from "#lib/testing/forms.js";
  import { asRole } from "#lib/testing/roles.js";

  import CarSeats from "./CarSeats.svelte";

  const de = getIntlayer("CarSeats", "de");
  const en = getIntlayer("CarSeats", "en");
  const seat = getIntlayer("TakeSeat", "de");

  const [max, lena, toni] = [
    buildMember({ name: "Max" }),
    buildMember({ name: "Lena" }),
    buildMember({ name: "Toni" }),
  ];
  const van = buildCar({ name: "Bandbus", seats: 6 });
  const golf = buildCar({ name: "Golf", seats: 1 });
  const longVan = buildCar({
    name: "Bandbus (VW T6 Multivan, langer Radstand, mit Anhängerkupplung)",
    seats: 9,
  });
  const passengers = [
    { carId: van.id, userId: max.id },
    { carId: golf.id, userId: lena.id },
  ];

  const { Story } = defineMeta({
    title: "Travel/CarSeats",
    component: CarSeats,
    args: {
      cars: [van, golf],
      passengers,
      members: [max, lena, toni],
      coming: [max.id, lena.id, toni.id],
      userId: max.id,
    },
  });
</script>

<Story
  name="Seats"
  play={async ({ canvas }) => {
    await expect(canvas.getByText(de.places({ taken: 1, seats: 6 }))).toBeVisible();
    const [vanStatus] = canvas.getAllByRole("status");
    await expect(vanStatus).toHaveTextContent(seat.mine);
    await expect(
      canvas.getByRole("button", { name: new RegExp(`^${seat.full}`, "u") }),
    ).toBeDisabled();
    await expect(canvas.getByText(de.unseated({ names: "Toni" }))).toBeVisible();
  }}
/>

<Story
  name="EditorAssigns"
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.assign({ car: "Bandbus" }) }));
    await expect(canvas.getByRole("checkbox", { name: "Max" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Toni" })).not.toBeChecked();
  }}
/>

<Story
  name="LogisticsAssigns"
  parameters={asRole("logistics")}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: de.assign({ car: "Bandbus" }) })).toBeVisible();
  }}
/>

<Story
  name="FinanceOnly"
  parameters={asRole("finance")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.assign({ car: "Bandbus" }) })).toBeNull();
  }}
/>

<Story
  name="Viewer"
  parameters={asRole("viewer")}
  play={async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: de.assign({ car: "Bandbus" }) })).toBeNull();
  }}
/>

<Story
  name="NoCars"
  args={{ cars: [], passengers: [] }}
  play={async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent("");
  }}
/>

<Story
  name="English"
  globals={{ locale: "en" }}
  play={async ({ canvas }) => {
    await expect(canvas.getByText(en.places({ taken: 1, seats: 6 }))).toBeVisible();
  }}
/>

<Story
  name="LongCarNameOnAPhone"
  args={{ cars: [longVan, golf], passengers: [{ carId: longVan.id, userId: max.id }] }}
  parameters={asRole("logistics")}
  globals={{ viewport: { value: "mobile1" } }}
  play={async ({ canvas, canvasElement }) => {
    const name = canvas.getAllByText(longVan.name)[0]?.getBoundingClientRect() ?? new DOMRect();
    const count = canvas
      .getByText(String(de.places({ taken: 1, seats: 9 })))
      .getBoundingClientRect();
    await expect(count.top).toBeLessThan(name.bottom);
    await expect(overflowing(canvasElement)).toEqual([]);
  }}
/>

<Story
  name="NotSavedTakesTheTickBack"
  beforeEach={() => {
    setActionResult({ type: "error", error: { status: 500, message: faker.lorem.sentence() } });
  }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: de.assign({ car: van.name }) }));
    const box = canvas.getByRole("checkbox", { name: toni.name });
    await userEvent.click(box);
    await waitFor(() => expect(box).not.toBeChecked());
  }}
/>
