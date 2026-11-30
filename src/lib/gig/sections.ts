import { dealSpecified } from "#lib/deal/deal.js";
import type { GigStatus } from "#lib/enums.js";
import { hasAccommodation } from "#lib/hospitality/accommodation.js";

import { hasContacts, hasHospitality, timesOf } from "./daysheet";
import type { GigDetail } from "./gig.types";

export const gigSectionGroups = [
  { id: "flow", sections: ["timetable", "setlist", "lineup"] },
  { id: "place", sections: ["contacts"] },
  { id: "supplies", sections: ["tech", "hospitality", "accommodation", "files"] },
  { id: "money", sections: ["deal", "travel", "settlement"] },
] as const;

const crewSectionGroups = [
  { id: "flow", sections: ["timetable", "setlist", "lineup"] },
  { id: "place", sections: ["contacts"] },
  { id: "supplies", sections: ["tech", "hospitality", "accommodation", "files"] },
  { id: "trip", sections: ["travel", "settlement"] },
] as const;

export type GigSectionGroupId =
  | (typeof gigSectionGroups)[number]["id"]
  | (typeof crewSectionGroups)[number]["id"];

export type GigSectionId = (typeof gigSectionGroups)[number]["sections"][number];

type SectionGig = Pick<
  GigDetail,
  | "timetable"
  | "venue"
  | "contacts"
  | "lineup"
  | "headliner"
  | "tech"
  | "hospitality"
  | "accommodation"
  | "deal"
  | "travel"
>;

export type SectionCounts = { songs: number; files: number; entries: number };

export const sectionOrder: GigSectionId[] = gigSectionGroups.flatMap((group) => group.sections);

const afterVenueYes: ReadonlySet<GigSectionId> = new Set<GigSectionId>([
  "timetable",
  "setlist",
  "lineup",
  "tech",
  "hospitality",
  "accommodation",
  "settlement",
]);

const hasLineup = (gig: Pick<SectionGig, "lineup" | "headliner">) =>
  gig.lineup.length > 0 || gig.headliner !== null;

export function emptySections(
  gig: Pick<
    SectionGig,
    "venue" | "contacts" | "lineup" | "headliner" | "hospitality" | "accommodation"
  > & {
    basics: { status: GigStatus };
  },
  counts: SectionCounts,
): GigSectionId[] {
  const requested = gig.basics.status === "requested";
  const empty: Partial<Record<GigSectionId, boolean>> = {
    setlist: counts.songs === 0,
    lineup: !hasLineup(gig),
    contacts: !hasContacts(gig),
    hospitality: !hasHospitality(gig.hospitality),
    accommodation: !hasAccommodation(gig.accommodation),
    files: counts.files === 0,
  };
  return sectionOrder.filter(
    (section) => empty[section] === true || (requested && afterVenueYes.has(section)),
  );
}

export function filledSections(gig: SectionGig, counts: SectionCounts): GigSectionId[] {
  const { soundEngineer, houseEngineer, riderSent } = gig.tech;
  const filled: Record<GigSectionId, boolean> = {
    timetable: timesOf(gig.timetable).length > 0,
    setlist: counts.songs > 0,
    lineup: hasLineup(gig),
    contacts: hasContacts(gig),
    tech: soundEngineer !== null || houseEngineer || riderSent,
    hospitality: hasHospitality(gig.hospitality),
    accommodation: hasAccommodation(gig.accommodation),
    files: counts.files > 0,
    deal: dealSpecified(gig.deal),
    travel: gig.travel.cars.length > 0,
    settlement: counts.entries > 0,
  };
  return sectionOrder.filter((section) => filled[section]);
}

export type SectionGroup = { id: GigSectionGroupId; sections: GigSectionId[] };

export function crewGroups(empty: readonly GigSectionId[]): SectionGroup[] {
  return crewSectionGroups
    .map((group) => ({
      id: group.id,
      sections: group.sections.filter((section) => !empty.includes(section)),
    }))
    .filter((group) => group.sections.length > 0);
}

export function showsPlaceholder(
  section: GigSectionId,
  empty: readonly GigSectionId[],
  editing: boolean,
): boolean {
  return empty.includes(section) && !editing;
}

export function groupOf(section: GigSectionId | null): GigSectionGroupId | undefined {
  return gigSectionGroups.find((group) => group.sections.some((other) => other === section))?.id;
}

export function activeSection(
  tops: readonly { id: GigSectionId; top: number }[],
  line: number,
  atBottom: boolean,
): GigSectionId | null {
  const passed = atBottom ? tops : tops.filter((entry) => entry.top <= line);
  return passed.at(-1)?.id ?? null;
}

export function editAction(section: GigSectionId): string {
  return section === "settlement" ? "?/settle" : `?/${section}`;
}
