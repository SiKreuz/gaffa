import type { Dictionary } from "intlayer";

import travelContent from "../travel.content";

const { fuelType, consumption, electricConsumption, electricityPrice, ratePerKm, seatCount } =
  travelContent.content;

export default {
  key: "CarSummary",
  content: { fuelType, consumption, electricConsumption, electricityPrice, ratePerKm, seatCount },
} satisfies Dictionary;
