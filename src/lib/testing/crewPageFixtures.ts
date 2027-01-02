import type { CrewGig } from "#lib/gig/crewGig.types.js";

import { buildCrewGig, buildCrewSettlement } from "./crewFixtures";
import { buildAuthUser } from "./roles";
import { buildBranding } from "./settingsFixtures";

export const buildCrewPage = (gig: CrewGig = buildCrewGig()) => ({
  view: "crew" as const,
  gig,
  setlist: [],
  members: [],
  people: [],
  files: [],
  entries: [],
  ownAnswer: null,
  settlement: buildCrewSettlement(),
  user: buildAuthUser("crew"),
  locale: "de" as const,
  overdueTasks: 0,
  dueFollowUps: 0,
  unansweredOffers: 0,
  discordReminder: null,
  branding: buildBranding(),
  accountUrl: null,
});
