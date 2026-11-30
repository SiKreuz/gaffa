import { z } from "zod";

import { searchAddresses } from "#lib/address/server/addressSearch.service.js";
import { toLocale } from "#lib/i18n/locale.js";
import { getHome } from "#lib/settings/server/settings.service.js";
import { listCrew, listMembers } from "#lib/user/server/user.service.js";

import { done, refused, tool } from "./tool";

const whoami = tool({
  name: "whoami",
  description: "Shows who you act as in Gaffa and which roles that person has.",
  action: "band",
  readOnly: true,
  input: z.object({}),
  run: (_input, { user }) =>
    Promise.resolve(done({ id: user.id, name: user.name, roles: user.roles })),
});

const listPeople = tool({
  name: "list_members",
  description:
    "Lists the band members and the crew (sound engineers, also those without a Gaffa account) with their ids; crew: true marks crew. Use member ids for answers (who played a gig), and any id for who paid or holds money in ledger entries.",
  action: "band",
  readOnly: true,
  input: z.object({}),
  run: async (_input, { db }) => {
    const [members, crew] = await Promise.all([listMembers(db), listCrew(db)]);
    return done([
      ...members.map((member) => ({ ...member, crew: false })),
      ...crew.map((person) => ({ ...person, crew: true })),
    ]);
  },
});

const searchAddress = tool({
  name: "search_address",
  description:
    "Searches addresses and places (also by venue name, e.g. 'Roxy Ulm'). Gaffa only accepts addresses picked from these results: pass street as `address`, plus postalCode, city, lat and lon of one result unchanged.",
  action: "band",
  readOnly: true,
  input: z.object({ query: z.string().trim().min(3).max(200) }),
  run: async ({ query }, { db, user, addressSearch }) => {
    const { homeLat, homeLon } = await getHome(db);
    const near = homeLat !== null && homeLon !== null ? { lat: homeLat, lon: homeLon } : undefined;
    const found = await searchAddresses(addressSearch, {
      query,
      lang: toLocale(user.locale),
      near,
    });
    return found === "unavailable"
      ? refused("The address search is unavailable right now. Try again later.")
      : done(found);
  },
});

export const lookupTools = [whoami, listPeople, searchAddress];
