import { toRole } from "#lib/contact/contact.js";
import { dealSpecified } from "#lib/deal/deal.js";
import { hasAccommodation } from "#lib/gig/daysheet.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { ChecklistCheck, ContactRole, DealType } from "#lib/labels.js";

import type { ChecklistItem } from "./checklist.types";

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
  carCount: number;
};

export type CheckKind = "manual" | "linked" | "derived";

export type ResolvedChecklistItem = ChecklistItem & { kind: CheckKind };

export type ChecklistGig = Pick<
  GigDetail,
  "basics" | "timetable" | "contacts" | "tech" | "deal" | "accommodation" | "travel"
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
    hasHouseContact: gig.contacts.some((link) =>
      link.roles.some((role) => toRole(role) === houseContactRole),
    ),
    hasSoundEngineer: gig.tech.soundEngineer !== null || gig.tech.houseEngineer,
    hasGetIn: hasStart(gig, "getin"),
    hasShowStart: hasStart(gig, "show"),
    songCount,
    hasAccommodation: hasAccommodation(gig.accommodation),
    carCount: gig.travel.cars.length,
  };
}

const linkedChecks = new Set<ChecklistCheck>(["invoice", "rentPaid", "gema"]);

export function kindOf(check: ChecklistCheck | null): CheckKind {
  if (check === null) return "manual";
  return linkedChecks.has(check) ? "linked" : "derived";
}

const doneWhen: Record<ChecklistCheck, (facts: ChecklistFacts) => boolean> = {
  deal: (facts) => facts.dealSpecified,
  houseContact: (facts) => facts.hasHouseContact,
  soundEngineer: (facts) => facts.hasSoundEngineer,
  times: (facts) => facts.hasGetIn && facts.hasShowStart,
  setlist: (facts) => facts.songCount > 0,
  accommodation: (facts) => facts.hasAccommodation,
  travel: (facts) => facts.carCount > 0,
  invoice: (facts) => facts.invoiceStatus !== "open",
  rentPaid: (facts) => facts.invoiceStatus === "paid",
  gema: (facts) => facts.gemaReported,
};

export function checkDone(check: ChecklistCheck, facts: ChecklistFacts): boolean {
  return doneWhen[check](facts);
}

const invoicedDeals = new Set<DealType>(["fixedFee", "donation"]);

export function applies(check: ChecklistCheck | null, facts: ChecklistFacts): boolean {
  if (check === "invoice") return invoicedDeals.has(facts.dealType);
  if (check === "rentPaid") return facts.dealType === "venueRental";
  return true;
}

export function resolveChecklist(
  items: readonly ChecklistItem[],
  facts: ChecklistFacts,
): ResolvedChecklistItem[] {
  return items
    .filter((item) => applies(item.check, facts))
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

function missingTimes(facts: ChecklistFacts): string {
  if (!facts.hasGetIn && !facts.hasShowStart) return "Get-in und Show fehlen";
  return facts.hasGetIn ? "Show fehlt" : "Get-in fehlt";
}

const derivedHints: Partial<Record<ChecklistCheck, (facts: ChecklistFacts) => string>> = {
  deal: () => "Konditionen unvollständig",
  houseContact: () => "Kein Kontakt mit Rolle „Technik“",
  soundEngineer: () => "Noch niemand eingetragen",
  times: missingTimes,
  setlist: () => "Noch keine Songs",
  accommodation: () => "Noch nichts ausgewählt",
  travel: () => "Noch kein Auto ausgewählt",
};

export function derivedHint(check: ChecklistCheck, facts: ChecklistFacts): string | null {
  return derivedHints[check]?.(facts) ?? null;
}

const linkedEffects: Partial<Record<ChecklistCheck, string>> = {
  invoice: "setzt Rechnung auf „Gestellt“",
  rentPaid: "setzt Rechnung auf „Bezahlt“",
  gema: "setzt GEMA auf „Gemeldet“",
};

export function linkedEffect(check: ChecklistCheck): string | null {
  return linkedEffects[check] ?? null;
}

export type CheckTarget = { section: string; title: string };

const targets: Partial<Record<ChecklistCheck, CheckTarget>> = {
  deal: { section: "deal", title: "Deal" },
  houseContact: { section: "contacts", title: "Kontakte" },
  soundEngineer: { section: "tech", title: "Technik" },
  times: { section: "timetable", title: "Zeitplan" },
  setlist: { section: "setlist", title: "Setlist" },
  accommodation: { section: "accommodation", title: "Übernachtung" },
  travel: { section: "travel", title: "Fahrt" },
};

export function checkTarget(check: ChecklistCheck): CheckTarget | null {
  return targets[check] ?? null;
}

export type RowDetails = {
  note: string | null;
  link: { text: string; section: string } | null;
};

function derivedLink(check: ChecklistCheck, facts: ChecklistFacts): RowDetails["link"] {
  const hint = derivedHint(check, facts);
  const target = checkTarget(check);
  if (hint === null || target === null) return null;
  return { text: `${hint} · ${target.title}`, section: target.section };
}

export function rowDetails(item: ResolvedChecklistItem, facts: ChecklistFacts): RowDetails {
  if (item.check === null) {
    const note = item.done && item.doneBy !== null ? `erledigt von ${item.doneBy}` : null;
    return { note, link: null };
  }
  if (item.kind === "linked") return { note: linkedEffect(item.check), link: null };
  return { note: null, link: item.done ? null : derivedLink(item.check, facts) };
}
