export const gigStatuses = ["requested", "pending", "confirmed", "declined", "cancelled"] as const;
export const displayStatuses = [
  "requested",
  "pending",
  "confirmed",
  "played",
  "settled",
  "declined",
  "cancelled",
] as const;
export const requestOutcomes = ["venueDeclined", "noAnswer", "withdrawn"] as const;
export const requestTargets = ["venue", "act", "festival"] as const;
export const gigTypes = ["club", "festival", "private", "support", "headliner"] as const;
export const dealTypes = [
  "fixedFee",
  "doorDeal",
  "versus",
  "venueRental",
  "donation",
  "unpaid",
] as const;
export const invoiceStatuses = ["open", "invoiced", "paid"] as const;
export const lodgingTypes = ["hotel", "guesthouse", "private", "promoter"] as const;
export const timetableKinds = [
  "loadin",
  "departure",
  "getin",
  "setup",
  "soundcheck",
  "doors",
  "support",
  "show",
  "changeover",
  "curfew",
  "teardown",
  "other",
] as const;
export const backlineProviders = ["unclear", "venue", "band", "support", "headliner"] as const;
export const fuelTypes = ["diesel", "petrol", "electric"] as const;
export const routeProblems = [
  "noHome",
  "homeNotFound",
  "previousGigNoVenue",
  "venueAddressNotFound",
  "noRoute",
  "routeServiceUnavailable",
] as const;
export const bandRoles = ["logistics", "booking", "finance", "admin"] as const;
export const roles = ["viewer", ...bandRoles, "crew"] as const;
export const contactRoles = ["booker", "onSite", "tech"] as const;
export const rsvpAnswers = ["yes", "no"] as const;
export const weekdays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export const checklistChecks = [
  "deal",
  "soundEngineer",
  "times",
  "accommodation",
  "travel",
  "houseContact",
  "setlist",
  "invoice",
  "paid",
  "rentPaid",
  "gema",
] as const;
export const dueUnits = [
  "weeksBefore",
  "daysBefore",
  "gigDay",
  "daysAfter",
  "weeksAfter",
  "none",
] as const;
export const checklistQuickDues = [
  "weekBefore",
  "threeDaysBefore",
  "dayBefore",
  "gigDay",
  "threeDaysAfter",
  "none",
] as const;
export const checklistPhases = ["preparation", "gigWeek", "after"] as const;
export const attachmentKinds = ["contract", "rider", "stagePlot", "invoice", "other"] as const;
export const ledgerDirections = ["income", "expense"] as const;
export const ledgerCategories = [
  "fee",
  "merch",
  "buyout",
  "travel",
  "support",
  "rent",
  "lodging",
  "catering",
  "crew",
  "gear",
  "other",
] as const;

export type GigStatus = (typeof gigStatuses)[number];
export type DisplayStatus = (typeof displayStatuses)[number];
export type RequestOutcome = (typeof requestOutcomes)[number];
export type RequestTarget = (typeof requestTargets)[number];
export type GigType = (typeof gigTypes)[number];
export type InvoiceStatus = (typeof invoiceStatuses)[number];
export type LodgingType = (typeof lodgingTypes)[number];
export type DealType = (typeof dealTypes)[number];
export type BacklineProvider = (typeof backlineProviders)[number];
export type TimetableKind = (typeof timetableKinds)[number];
export type FuelType = (typeof fuelTypes)[number];
export type RouteProblem = (typeof routeProblems)[number];
export type Role = (typeof roles)[number];
export type BandRole = (typeof bandRoles)[number];
export type ContactRole = (typeof contactRoles)[number];
export type RsvpAnswer = (typeof rsvpAnswers)[number];
export type Weekday = (typeof weekdays)[number];
export type ChecklistCheck = (typeof checklistChecks)[number];
export type DueUnit = (typeof dueUnits)[number];
export type ChecklistPhase = (typeof checklistPhases)[number];
export type QuickDue = (typeof checklistQuickDues)[number];
export type AttachmentKind = (typeof attachmentKinds)[number];
export type LedgerDirection = (typeof ledgerDirections)[number];
export type LedgerCategory = (typeof ledgerCategories)[number];

export function keyOf<K extends string>(values: readonly K[], value: string): K {
  const found = values.find((candidate) => candidate === value);
  if (found === undefined) {
    throw new Error(`Unknown value: ${value}`);
  }
  return found;
}
