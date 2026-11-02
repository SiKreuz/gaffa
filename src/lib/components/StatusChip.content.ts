import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";

export default {
  key: "StatusChip",
  content: {
    status: enumsContent.content.gigStatus,
  },
} satisfies Dictionary;
