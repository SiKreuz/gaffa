import { faker } from "@faker-js/faker/locale/en";

import type { DealInput } from "#lib/deal/deal.schema.js";
import type { DealType } from "#lib/enums.js";

const amountOf = {
  fee: () => faker.number.int({ min: 100, max: 2000 }),
  doorPercent: () => faker.number.int({ min: 50, max: 100 }),
  costs: () => faker.number.int({ min: 0, max: 500 }),
  rent: () => faker.number.int({ min: 0, max: 800 }),
  deposit: () => faker.number.int({ min: 0, max: 300 }),
  ticketPresale: () => faker.number.float({ min: 8, max: 25, fractionDigits: 2 }),
  ticketDoor: () => faker.number.float({ min: 10, max: 30, fractionDigits: 2 }),
  expectedAttendance: () => faker.number.int({ min: 20, max: 500 }),
};

type DealAmount = keyof typeof amountOf;

const tickets: DealAmount[] = ["ticketPresale", "ticketDoor", "expectedAttendance"];

const dealAmounts: Record<DealType, DealAmount[]> = {
  fixedFee: ["fee", "deposit", "ticketPresale", "ticketDoor"],
  doorDeal: ["doorPercent", "costs", ...tickets],
  versus: ["fee", "doorPercent", "costs", "deposit", ...tickets],
  venueRental: ["rent", "costs", "deposit", ...tickets],
  donation: ["fee"],
  unpaid: ["ticketPresale", "ticketDoor"],
};

export const buildDealAmounts = (dealType: DealType): Pick<DealInput, DealAmount> => ({
  fee: null,
  doorPercent: null,
  costs: null,
  rent: null,
  deposit: null,
  ticketPresale: null,
  ticketDoor: null,
  expectedAttendance: null,
  ...Object.fromEntries(dealAmounts[dealType].map((amount) => [amount, amountOf[amount]()])),
});
