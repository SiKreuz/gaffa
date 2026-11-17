import type { ChecklistFacts } from "#lib/checklist/checks.js";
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

export const buildChecklistFacts = (overrides: Partial<ChecklistFacts> = {}): ChecklistFacts => ({
  dealSpecified: false,
  dealType: "fixedFee",
  invoiceStatus: "open",
  gemaReported: false,
  hasHouseContact: false,
  hasSoundEngineer: false,
  hasGetIn: false,
  hasShowStart: false,
  songCount: 0,
  hasAccommodation: false,
  unplacedCount: 0,
  carCount: 0,
  ...overrides,
});
