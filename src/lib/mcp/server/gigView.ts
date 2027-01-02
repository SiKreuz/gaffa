import { dueDate } from "#lib/checklist/checklist.js";
import type { ChecklistItem } from "#lib/checklist/checklist.types.js";
import { checklistFacts, checkTarget, resolveChecklist } from "#lib/checklist/checks.js";
import { getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { Reader } from "#lib/server/db.js";
import { getSetlist } from "#lib/song/server/song.service.js";
import type { GigTech } from "#lib/tech/tech.types.js";
import type { GigTravel } from "#lib/travel/travel.types.js";

export function gigRow(gig: GigDetail) {
  return {
    id: gig.id,
    title: gig.basics.title,
    date: gig.basics.date,
    status: gig.basics.status,
    type: gig.basics.type,
    venue: gig.venue && { id: gig.venue.id, name: gig.venue.name, city: gig.venue.city },
    tourId: gig.basics.tourId,
  };
}

function techView({
  soundEngineers: [soundEngineer],
  houseEngineer,
  riderSent,
  techNotes,
  backline,
}: GigTech) {
  return {
    soundEngineer: soundEngineer ? { id: soundEngineer.id, name: soundEngineer.name } : null,
    houseEngineer,
    riderSent,
    techNotes,
    backline: backline.map(({ name, provider, note }) => ({ name, provider, note })),
  };
}

function travelView({ cars, ...travel }: GigTravel) {
  return {
    ...travel,
    cars: cars.map(({ id, name, seats, fuel }) => ({ id, name, seats, fuel })),
  };
}

export function gigView(gig: GigDetail) {
  return {
    ...gigRow(gig),
    basics: gig.basics,
    headliner: gig.headliner,
    festival: gig.festival,
    lineup: gig.lineup.map(({ actId, name, stageTime, sharesBackline, fee }) => ({
      actId,
      name,
      stageTime,
      sharesBackline,
      fee,
    })),
    deal: gig.deal,
    timetable: gig.timetable.map(({ kind, start, end, label, fixed }) => ({
      kind,
      start,
      end,
      label,
      fixed,
    })),
    tech: techView(gig.tech),
    travel: travelView(gig.travel),
    hospitality: gig.hospitality,
    accommodation: gig.accommodation,
    answers: gig.rsvps.map(({ userId, answer }) => ({ userId, answer })),
    settled: gig.settled,
  };
}

function checklistView(gig: GigDetail, items: readonly ChecklistItem[], songCount: number) {
  return resolveChecklist(items, checklistFacts(gig, songCount)).map((item) => ({
    id: item.id,
    label: item.label,
    check: item.check,
    kind: item.kind,
    done: item.done,
    dueDate: dueDate(gig.basics.date, item.dueOffsetDays),
    section: item.check === null ? null : checkTarget(item.check),
  }));
}

export async function gigChecklist(db: Reader, gig: GigDetail) {
  const [items, setlist] = await Promise.all([getChecklist(db, gig.id), getSetlist(db, gig.id)]);
  const songCount = setlist.filter((entry) => entry.kind === "song").length;
  return checklistView(gig, items, songCount);
}
