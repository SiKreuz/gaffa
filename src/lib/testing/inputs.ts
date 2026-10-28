import type { DealTerms } from "#lib/deal/deal.js";

export const buildDealTerms = (overrides: Partial<DealTerms> = {}): DealTerms => ({
  dealType: "fixedFee",
  fee: null,
  doorPercent: null,
  costs: null,
  rent: null,
  ticketPresale: null,
  ticketDoor: null,
  expectedAttendance: null,
  ...overrides,
});
