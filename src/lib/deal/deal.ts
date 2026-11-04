import type { DealType } from "#lib/enums.js";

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

export type Estimate = {
  revenue: number | null;
  income: number | null;
  travel: number | null;
  net: number | null;
  perPerson: number | null;
  breakEven: number | null;
};

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function doorShare(revenue: number, deal: DealTerms) {
  return (Math.max(0, revenue - (deal.costs ?? 0)) * (deal.doorPercent ?? 0)) / 100;
}

function income(deal: DealTerms, revenue: number | null): number | null {
  switch (deal.dealType) {
    case "fixedFee":
    case "donation": {
      return deal.fee;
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

function breakEven(deal: DealTerms, price: number | null, travel: number): number | null {
  if (price === null || price <= 0) {
    return null;
  }
  const share = (deal.doorPercent ?? 0) / 100;
  const costs = deal.costs ?? 0;
  switch (deal.dealType) {
    case "doorDeal": {
      return share > 0 ? Math.ceil((costs + travel / share) / price) : null;
    }
    case "versus": {
      return share > 0 ? Math.ceil((costs + (deal.fee ?? 0) / share) / price) : null;
    }
    case "venueRental": {
      return Math.ceil(((deal.rent ?? 0) + costs + travel) / price);
    }
    case "fixedFee":
    case "donation":
    case "unpaid": {
      return null;
    }
  }
}

export function estimate(deal: DealTerms, travel: number | null, people: number): Estimate {
  const price = deal.ticketPresale ?? deal.ticketDoor;
  const revenue =
    price === null || deal.expectedAttendance === null ? null : price * deal.expectedAttendance;
  const value = income(deal, revenue);
  const net = value === null ? null : round(value - (travel ?? 0));
  return {
    revenue: revenue === null ? null : round(revenue),
    income: value === null ? null : round(value),
    travel,
    net,
    perPerson: net === null || people <= 0 ? null : round(net / people),
    breakEven: breakEven(deal, price, travel ?? 0),
  };
}

export type DealFields = {
  fee: boolean;
  percent: boolean;
  costs: boolean;
  rent: boolean;
  tickets: boolean;
};

export function dealFields(dealType: DealType): DealFields {
  return {
    fee: dealType === "fixedFee" || dealType === "versus" || dealType === "donation",
    percent: dealType === "doorDeal" || dealType === "versus",
    costs: dealType === "doorDeal" || dealType === "versus" || dealType === "venueRental",
    rent: dealType === "venueRental",
    tickets: dealType !== "fixedFee" && dealType !== "unpaid",
  };
}

export function dealSpecified(deal: Pick<DealTerms, "dealType" | "fee" | "doorPercent" | "rent">) {
  const uses = dealFields(deal.dealType);
  return (
    (!uses.fee || deal.fee !== null) &&
    (!uses.percent || deal.doorPercent !== null) &&
    (!uses.rent || deal.rent !== null)
  );
}
