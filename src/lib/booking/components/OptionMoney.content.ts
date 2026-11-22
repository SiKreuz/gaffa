import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import bookingContent from "../booking.content";

const { fixed, door, estimate } = bookingContent.content;

export default {
  key: "OptionMoney",
  content: {
    fixed,
    door,
    estimate,
    unknown: t({ de: "Betrag noch offen", en: "Amount not known yet" }),
  },
} satisfies Dictionary;
