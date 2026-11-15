import { hasAccommodation, hasContacts, hasHospitality } from "./daysheet";
import type { GigDetail } from "./gig.types";

export const gigSectionGroups = [
  { id: "flow", sections: ["timetable", "setlist", "lineup"] },
  { id: "place", sections: ["contacts"] },
  { id: "supplies", sections: ["tech", "hospitality", "accommodation", "files"] },
  { id: "money", sections: ["deal", "travel"] },
] as const;

export type GigSectionGroupId = (typeof gigSectionGroups)[number]["id"];

export type GigSectionId = (typeof gigSectionGroups)[number]["sections"][number];

export function emptySections(
  gig: Pick<GigDetail, "venue" | "contacts" | "lineup" | "hospitality" | "accommodation">,
  counts: { songs: number; files: number },
): GigSectionId[] {
  const empty: Partial<Record<GigSectionId, boolean>> = {
    setlist: counts.songs === 0,
    lineup: gig.lineup.length === 0,
    contacts: !hasContacts(gig),
    hospitality: !hasHospitality(gig.hospitality),
    accommodation: !hasAccommodation(gig.accommodation),
    files: counts.files === 0,
  };
  return gigSectionGroups
    .flatMap((group) => group.sections)
    .filter((section) => empty[section] === true);
}

export function showsPlaceholder(
  section: GigSectionId,
  empty: readonly GigSectionId[],
  editing: boolean,
): boolean {
  return empty.includes(section) && !editing;
}
