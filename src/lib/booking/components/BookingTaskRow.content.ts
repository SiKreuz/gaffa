import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "BookingTaskRow",
  content: {
    followUp: insert(t({ de: "Nachfassen bei {{venue}}", en: "Follow up with {{venue}}" })),
    tellVenue: insert(t({ de: "Absage an {{venue}} schicken", en: "Tell {{venue}} we withdraw" })),
    done: insert(t({ de: "{{task}}: erledigt", en: "{{task}}: done" })),
  },
} satisfies Dictionary;
