import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import songContent from "../song.content";

export default {
  key: "SetlistEditor",
  content: {
    song: t({ de: "Song", en: "Song" }),
    transition: t({ de: "Übergang", en: "Transition" }),
    addTransition: t({ de: "Übergang hinzufügen", en: "Add transition" }),
    transitionPlaceholder: t({
      de: "Übergang zum nächsten Song",
      en: "Transition to the next song",
    }),
    move: insert(t({ de: "{{title}} verschieben", en: "Move {{title}}" })),
    remove: insert(t({ de: "{{title}} entfernen", en: "Remove {{title}}" })),
    add: insert(t({ de: "{{title}} zur Setlist hinzufügen", en: "Add {{title}} to the setlist" })),
    drag: insert(
      t({ de: "{{title}} in die Setlist ziehen", en: "Drag {{title}} into the setlist" }),
    ),
    hint: t({
      de: "Am Griff ziehen zum Sortieren, oder Griff fokussieren und Leertaste drücken.",
      en: "Drag a handle to reorder, or focus it and press Space.",
    }),
    keyboardHint: t({
      de: "↑ ↓ verschieben · Leertaste ablegen · Esc abbrechen",
      en: "↑ ↓ move · Space drop · Esc cancel",
    }),
    lifted: insert(
      t({
        de: "{{title}} angehoben, Position {{position}} von {{count}}. Pfeiltasten verschieben, Leertaste legt ab, Escape bricht ab.",
        en: "{{title}} lifted, position {{position}} of {{count}}. Arrow keys move, Space drops, Escape cancels.",
      }),
    ),
    moved: insert(
      t({
        de: "{{title}}, Position {{position}} von {{count}}.",
        en: "{{title}}, position {{position}} of {{count}}.",
      }),
    ),
    dropped: insert(
      t({
        de: "{{title}} abgelegt auf Position {{position}} von {{count}}.",
        en: "{{title}} dropped at position {{position}} of {{count}}.",
      }),
    ),
    cancelled: insert(
      t({
        de: "Abgebrochen. {{title}} wieder auf Position {{position}}.",
        en: "Cancelled. {{title}} is back at position {{position}}.",
      }),
    ),
    added: insert(t({ de: "{{title}} hinzugefügt.", en: "{{title}} added." })),
    removed: insert(t({ de: "{{title}} entfernt.", en: "{{title}} removed." })),
    empty: t({ de: "Noch keine Songs in der Setlist", en: "No songs in the setlist yet" }),
    emptyHint: t({
      de: "Songs aus dem Repertoire hierher ziehen oder mit + hinzufügen.",
      en: "Drag songs here from the repertoire or add them with +.",
    }),
    repertoire: t({ de: "Repertoire", en: "Repertoire" }),
    search: songContent.content.search,
    searchPlaceholder: songContent.content.searchPlaceholder,
    inSet: t({ de: "im Set", en: "in set" }),
    noMatch: t({ de: "Kein Song gefunden.", en: "No song found." }),
  },
} satisfies Dictionary;
