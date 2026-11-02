import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import gigContent from "../gig.content";

export default {
  key: "AddSectionChips",
  content: {
    add: commonContent.content.add,
    contacts: t({ de: "Kontakte", en: "Contacts" }),
    setlist: t({ de: "Setlist", en: "Setlist" }),
    lineup: gigContent.content.lineup,
    hospitality: gigContent.content.hospitality,
    accommodation: gigContent.content.accommodation,
  },
} satisfies Dictionary;
