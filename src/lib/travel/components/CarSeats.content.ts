import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "CarSeats",
  content: {
    places: insert(
      t({ de: "{{taken}} von {{seats}} Plätzen", en: "{{taken}} of {{seats}} seats" }),
    ),
    people: t({
      de: plural({ one: "{{count}} Person", other: "{{count}} Personen" }),
      en: plural({ one: "{{count}} person", other: "{{count}} people" }),
    }),
    ridesHere: insert(t({ de: "Hier fahren: {{names}}", en: "Riding here: {{names}}" })),
    unseated: insert(t({ de: "Noch ohne Platz: {{names}}", en: "No seat yet: {{names}}" })),
    assign: insert(t({ de: "Wer fährt im {{car}}?", en: "Who rides in the {{car}}?" })),
    unseatedShort: t({ de: "noch ohne Platz", en: "no seat yet" }),
    nobody: t({ de: "Noch niemand hat zugesagt.", en: "Nobody has said yes yet." }),
  },
} satisfies Dictionary;
