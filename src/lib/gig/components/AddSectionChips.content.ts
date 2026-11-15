import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import gigContent from "../gig.content";

export default {
  key: "AddSectionChips",
  content: {
    add: commonContent.content.add,
    contacts: commonContent.content.contacts,
    setlist: commonContent.content.setlist,
    lineup: gigContent.content.lineup,
    hospitality: gigContent.content.hospitality,
    accommodation: gigContent.content.accommodation,
    files: commonContent.content.files,
  },
} satisfies Dictionary;
