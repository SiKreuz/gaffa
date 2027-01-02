import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "CrewOfferRow",
  content: {
    getIn: enumsContent.content.timetableKind.getin,
    show: enumsContent.content.timetableKind.show,
    bandUndecided: gigContent.content.bandUndecided,
  },
} satisfies Dictionary;
