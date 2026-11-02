import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "Section",
  content: {
    edit: commonContent.content.edit,
    editTitle: insert(t({ de: "{{title}} bearbeiten", en: "Edit {{title}}" })),
  },
} satisfies Dictionary;
