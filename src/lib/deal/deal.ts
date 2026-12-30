import { countable } from "#lib/countable.js";
import type { DealType, InvoiceStatus } from "#lib/enums.js";

export type DealTerms = {
  dealType: DealType;
  fee: number | null;
  doorPercent: number | null;
  costs: number | null;
  rent: number | null;
  ticketPresale: number | null;
  ticketDoor: number | null;
  expectedAttendance: number | null;
};

type BreakEven = {
  tickets: number;
  covers: "guarantee" | "costs" | "costsAndTravel" | "costsAndSupport" | "costsTravelAndSupport";
};

export type Estimate = {
  revenue: number | null;
  income: number | null;
  travel: number | null;
  net: number | null;
  perPerson: number | null;
  breakEven: BreakEven | null;
};

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function doorShare(revenue: number, deal: DealTerms) {
  return (Math.max(0, revenue - (deal.costs ?? 0)) * (deal.doorPercent ?? 0)) / 100;
}

function income(deal: DealTerms, revenue: number | null): number | null {
  switch (deal.dealType) {
    case "fixedFee": {
      return deal.fee;
    }
    case "donation": {
      return deal.fee ?? 0;
    }
    case "unpaid": {
      return 0;
    }
    case "doorDeal": {
      return revenue === null ? null : doorShare(revenue, deal);
    }
    case "versus": {
      if (revenue === null) {
        return deal.fee;
      }
      return Math.max(deal.fee ?? 0, doorShare(revenue, deal));
    }
    case "venueRental": {
      return revenue === null ? null : revenue - (deal.rent ?? 0) - (deal.costs ?? 0);
    }
  }
}

function breakEvenTickets(deal: DealTerms, price: number, travel: number): number | null {
  const share = (deal.doorPercent ?? 0) / 100;
  const costs = deal.costs ?? 0;
  switch (deal.dealType) {
    case "doorDeal": {
      return share > 0 ? (costs + travel / share) / price : null;
    }
    case "versus": {
      return share > 0 ? (costs + (deal.fee ?? 0) / share) / price : null;
    }
    case "venueRental": {
      return ((deal.rent ?? 0) + costs + travel) / price;
    }
    case "fixedFee":
    case "donation":
    case "unpaid": {
      return null;
    }
  }
}

type OwnCosts = { travel: number | null; support: number | null };

function coveredCosts({ travel, support }: OwnCosts): BreakEven["covers"] {
  const supported = support !== null && support > 0;
  if (travel === null) {
    return supported ? "costsAndSupport" : "costs";
  }
  return supported ? "costsTravelAndSupport" : "costsAndTravel";
}

function breakEven(deal: DealTerms, price: number | null, own: OwnCosts): BreakEven | null {
  if (price === null || price <= 0) {
    return null;
  }
  const exact = countable(breakEvenTickets(deal, price, (own.travel ?? 0) + (own.support ?? 0)));
  const tickets = exact === null ? null : Math.ceil(round(exact));
  if (tickets === null || tickets <= 0) {
    return null;
  }
  if (deal.dealType === "versus") {
    return { tickets, covers: "guarantee" };
  }
  return { tickets, covers: coveredCosts(own) };
}

export function estimate(
  deal: DealTerms,
  travel: number | null,
  people: number,
  support: number | null = null,
): Estimate {
  const price = deal.ticketPresale ?? deal.ticketDoor;
  const revenue =
    price === null || deal.expectedAttendance === null
      ? null
      : countable(price * deal.expectedAttendance);
  const value = countable(income(deal, revenue));
  const ownCosts = (travel ?? 0) + (support ?? 0);
  const net = value === null ? null : round(value - ownCosts);
  return {
    revenue: revenue === null ? null : round(revenue),
    income: value === null ? null : round(value),
    travel,
    net,
    perPerson: net === null || people <= 0 ? null : round(net / people),
    breakEven: breakEven(deal, price, { travel, support }),
  };
}

export type FeeLabel = "fee" | "guarantee" | "hat";

export type PaymentDirection = "in" | "out" | "none";

export type PaidDirection = Exclude<PaymentDirection, "none">;

export type CostsLabel = "promoter" | "own";

export type DepositLabel = "toUs" | "toVenue";

type RequiredField = "fee" | "doorPercent" | "rent";

export type DealProfile = {
  fee: FeeLabel | null;
  doorPercent: boolean;
  costs: CostsLabel | null;
  rent: boolean;
  deposit: DepositLabel | null;
  ticketPrices: boolean;
  expectedAttendance: boolean;
  presaleLinks: boolean;
  required: readonly RequiredField[];
  payment: PaymentDirection;
};

const unused = {
  fee: null,
  doorPercent: false,
  costs: null,
  rent: false,
  deposit: null,
  ticketPrices: false,
  expectedAttendance: false,
  presaleLinks: false,
  required: [],
} as const;

const doorTerms = {
  doorPercent: true,
  costs: "promoter",
  ticketPrices: true,
  expectedAttendance: true,
  presaleLinks: true,
} as const;

export const dealProfiles: Record<DealType, DealProfile> = {
  fixedFee: {
    ...unused,
    fee: "fee",
    deposit: "toUs",
    ticketPrices: true,
    presaleLinks: true,
    required: ["fee"],
    payment: "in",
  },
  doorDeal: { ...unused, ...doorTerms, required: ["doorPercent"], payment: "in" },
  versus: {
    ...unused,
    ...doorTerms,
    fee: "guarantee",
    deposit: "toUs",
    required: ["fee", "doorPercent"],
    payment: "in",
  },
  venueRental: {
    ...unused,
    ...doorTerms,
    doorPercent: false,
    costs: "own",
    rent: true,
    deposit: "toVenue",
    required: ["rent"],
    payment: "out",
  },
  donation: { ...unused, fee: "hat", payment: "none" },
  unpaid: { ...unused, ticketPrices: true, presaleLinks: true, payment: "none" },
};

export function usesMoneyTerms(profile: DealProfile): boolean {
  return (
    profile.fee !== null ||
    profile.doorPercent ||
    profile.rent ||
    profile.costs !== null ||
    profile.deposit !== null
  );
}

export const paymentSteps: Record<PaymentDirection, readonly InvoiceStatus[]> = {
  in: ["open", "invoiced", "paid"],
  out: ["open", "paid"],
  none: ["open"],
};

export function dealSpecified(deal: Pick<DealTerms, "dealType" | RequiredField>) {
  return dealProfiles[deal.dealType].required.every((field) => deal[field] !== null);
}

type DealValues = DealTerms & { deposit: number | null; presaleLinks: readonly unknown[] };

export function paymentStatus(
  previous: DealType,
  next: DealType,
  status: InvoiceStatus,
): InvoiceStatus {
  const { payment } = dealProfiles[next];
  const kept = dealProfiles[previous].payment === payment && paymentSteps[payment].includes(status);
  return kept ? status : "open";
}

function used<T>(uses: boolean, value: T): T | null {
  return uses ? value : null;
}

export function usedTerms<T extends DealTerms>(deal: T): T {
  const profile = dealProfiles[deal.dealType];
  return {
    ...deal,
    fee: used(profile.fee !== null, deal.fee),
    doorPercent: used(profile.doorPercent, deal.doorPercent),
    costs: used(profile.costs !== null, deal.costs),
    rent: used(profile.rent, deal.rent),
    ticketPresale: used(profile.ticketPrices, deal.ticketPresale),
    ticketDoor: used(profile.ticketPrices, deal.ticketDoor),
    expectedAttendance: used(profile.expectedAttendance, deal.expectedAttendance),
  };
}

export function usedDeal<T extends DealValues>(deal: T): T {
  const profile = dealProfiles[deal.dealType];
  return {
    ...usedTerms(deal),
    deposit: used(profile.deposit !== null, deal.deposit),
    presaleLinks: profile.presaleLinks ? deal.presaleLinks : [],
  };
}
