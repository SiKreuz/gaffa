import { dealProfiles, dealSpecified } from "#lib/deal/deal.js";
import type { PaymentDirection } from "#lib/deal/deal.js";
import type { ChecklistCheck, ContactRole, DealType } from "#lib/enums.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import { hasAccommodation, unplacedMembers } from "#lib/hospitality/accommodation.js";
import { comingIds } from "#lib/rsvp/roster.js";
import { soundEngineerOpen } from "#lib/tech/tech.js";

import { checkSectionSchema, linkedChecks } from "./checklist.types";
import type {
  CheckLink,
  ChecklistItem,
  CheckSection,
  DerivedHint,
  LinkedCheck,
} from "./checklist.types";

export type ChecklistFacts = {
  dealSpecified: boolean;
  dealType: DealType;
  invoiceStatus: GigDetail["deal"]["invoiceStatus"];
  gemaReported: boolean;
  hasHouseContact: boolean;
  hasSoundEngineer: boolean;
  hasGetIn: boolean;
  hasShowStart: boolean;
  songCount: number;
  hasAccommodation: boolean;
  unplacedCount: number;
  carCount: number;
};

export type CheckKind = "manual" | "linked" | "derived";

export type ResolvedChecklistItem = ChecklistItem & { kind: CheckKind };

export type ChecklistGig = Pick<
  GigDetail,
  "basics" | "timetable" | "contacts" | "tech" | "deal" | "accommodation" | "travel" | "rsvps"
>;

const houseContactRole: ContactRole = "tech";

function hasStart(gig: ChecklistGig, kind: "getin" | "show"): boolean {
  return gig.timetable.some((entry) => entry.kind === kind && entry.start !== "");
}

export function checklistFacts(gig: ChecklistGig, songCount: number): ChecklistFacts {
  return {
    dealSpecified: dealSpecified(gig.deal),
    dealType: gig.deal.dealType,
    invoiceStatus: gig.deal.invoiceStatus,
    gemaReported: gig.deal.gemaReported,
    hasHouseContact: gig.contacts.some((link) => link.roles.includes(houseContactRole)),
    hasSoundEngineer: !soundEngineerOpen(gig.tech),
    hasGetIn: hasStart(gig, "getin"),
    hasShowStart: hasStart(gig, "show"),
    songCount,
    hasAccommodation: hasAccommodation(gig.accommodation),
    unplacedCount: unplacedMembers(gig.accommodation, comingIds(gig.rsvps, gig.tech.soundEngineers))
      .length,
    carCount: gig.travel.cars.length,
  };
}

export function isLinked(check: ChecklistCheck): check is LinkedCheck {
  return linkedChecks.some((linked) => linked === check);
}

export function removable(check: ChecklistCheck | null): boolean {
  return kindOf(check) !== "linked";
}

export function kindOf(check: ChecklistCheck | null): CheckKind {
  if (check === null) {
    return "manual";
  }
  return isLinked(check) ? "linked" : "derived";
}

const doneWhen: Record<ChecklistCheck, (facts: ChecklistFacts) => boolean> = {
  deal: (facts) => facts.dealSpecified,
  houseContact: (facts) => facts.hasHouseContact,
  soundEngineer: (facts) => facts.hasSoundEngineer,
  times: (facts) => facts.hasGetIn && facts.hasShowStart,
  setlist: (facts) => facts.songCount > 0,
  accommodation: (facts) => facts.hasAccommodation && facts.unplacedCount === 0,
  travel: (facts) => facts.carCount > 0,
  invoice: (facts) => facts.invoiceStatus !== "open",
  paid: (facts) => facts.invoiceStatus === "paid",
  rentPaid: (facts) => facts.invoiceStatus === "paid",
  gema: (facts) => facts.gemaReported,
};

export function checkDone(check: ChecklistCheck, facts: ChecklistFacts): boolean {
  return doneWhen[check](facts);
}

const paymentChecks: Record<PaymentDirection, readonly ChecklistCheck[]> = {
  in: ["invoice", "paid"],
  out: ["rentPaid"],
  none: [],
};

const allPaymentChecks = new Set(Object.values(paymentChecks).flat());

export function applies(check: ChecklistCheck | null, dealType: DealType): boolean {
  if (check === null || !allPaymentChecks.has(check)) {
    return true;
  }
  return paymentChecks[dealProfiles[dealType].payment].includes(check);
}

export function resolveChecklist(
  items: readonly ChecklistItem[],
  facts: ChecklistFacts,
): ResolvedChecklistItem[] {
  return items
    .filter((item) => applies(item.check, facts.dealType))
    .map((item) => ({
      ...item,
      kind: kindOf(item.check),
      done: item.check === null ? item.done : checkDone(item.check, facts),
    }));
}

export function progress(items: readonly { done: boolean }[]): { done: number; total: number } {
  return { done: items.filter((item) => item.done).length, total: items.length };
}

export function nextOpen<T extends { done: boolean; dueOffsetDays: number | null }>(
  items: readonly T[],
): T | undefined {
  return items
    .filter((item) => !item.done && item.dueOffsetDays !== null)
    .toSorted((a, b) => (a.dueOffsetDays ?? 0) - (b.dueOffsetDays ?? 0))
    .at(0);
}

function missingTimes(facts: ChecklistFacts): DerivedHint {
  if (!facts.hasGetIn && !facts.hasShowStart) {
    return "getInAndShowMissing";
  }
  return facts.hasGetIn ? "showMissing" : "getInMissing";
}

const derivedHintOf: Partial<Record<ChecklistCheck, (facts: ChecklistFacts) => DerivedHint>> = {
  deal: () => "dealIncomplete",
  houseContact: () => "noTechContact",
  soundEngineer: () => "noSoundEngineer",
  times: missingTimes,
  setlist: () => "noSongs",
  accommodation: (facts) => (facts.hasAccommodation ? "peopleWithoutBed" : "noAccommodation"),
  travel: () => "noCar",
};

export function derivedHint(check: ChecklistCheck, facts: ChecklistFacts): DerivedHint | null {
  return derivedHintOf[check]?.(facts) ?? null;
}

const targets: Partial<Record<ChecklistCheck, CheckSection>> = {
  deal: "deal",
  houseContact: "contacts",
  soundEngineer: "tech",
  times: "timetable",
  setlist: "setlist",
  accommodation: "accommodation",
  travel: "travel",
};

export function checkTarget(check: ChecklistCheck): CheckSection | null {
  return targets[check] ?? null;
}

export type RowDetails = {
  doneBy: string | null;
  effect: LinkedCheck | null;
  link: CheckLink | null;
};

function derivedLink(check: ChecklistCheck, facts: ChecklistFacts): CheckLink | null {
  const hint = derivedHint(check, facts);
  const section = checkTarget(check);
  if (hint === null || section === null) {
    return null;
  }
  return { hint, section };
}

const noDetails: RowDetails = { doneBy: null, effect: null, link: null };

export function rowDetails(item: ResolvedChecklistItem, facts: ChecklistFacts): RowDetails {
  if (item.check === null) {
    return { ...noDetails, doneBy: item.done ? item.doneBy : null };
  }
  if (isLinked(item.check)) {
    return { ...noDetails, effect: item.check };
  }
  return { ...noDetails, link: item.done ? null : derivedLink(item.check, facts) };
}

export function checkSectionFromHash(hash: string): CheckSection | null {
  const result = checkSectionSchema.safeParse(hash.slice(1));
  return result.success ? result.data : null;
}
