import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import songContent from "../song.content";

export default {
  key: "SongTable",
  content: {
    repertoire: t({ de: "Repertoire", en: "Repertoire" }),
    songCount: t({
      de: plural({ one: "{{count}} Song", other: "{{count}} Songs" }),
      en: plural({ one: "{{count}} song", other: "{{count}} songs" }),
    }),
    totalDuration: insert(t({ de: "{{duration}} gesamt", en: "{{duration}} in total" })),
    description: t({
      de: "Aus diesen Songs stellst du die Setlist pro Gig zusammen.",
      en: "You build each gig's setlist from these songs.",
    }),
    search: songContent.content.search,
    searchPlaceholder: songContent.content.searchPlaceholder,
    title: t({ de: "Titel", en: "Title" }),
    note: commonContent.content.note,
    duration: t({ de: "Dauer", en: "Duration" }),
    durationInput: t({ de: "Dauer (m:ss)", en: "Duration (m:ss)" }),
    actions: t({ de: "Aktionen", en: "Actions" }),
    editSong: insert(t({ de: "„{{title}}“ bearbeiten", en: "Edit “{{title}}”" })),
    noMatches: insert(
      t({ de: "Kein Song passt zu „{{query}}“.", en: "No song matches “{{query}}”." }),
    ),
    confirmDelete: insert(
      t({
        de: "Song „{{title}}“ löschen? Er verschwindet auch aus allen Setlists.",
        en: "Delete the song “{{title}}”? It also disappears from every setlist.",
      }),
    ),
    delete: commonContent.content.delete,
    noSongs: songContent.content.noSongs,
    createSong: t({ de: "Song anlegen", en: "Create song" }),
    addSong: songContent.content.addSong,
  },
} satisfies Dictionary;
