<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { getIntlayer } from "intlayer";
  import { expect } from "storybook/test";

  import { buildCar, buildMember } from "#lib/testing/fixtures.js";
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
