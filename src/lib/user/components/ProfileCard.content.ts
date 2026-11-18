import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import userContent from "../user.content";

const { changePicture, refreshPicture, refreshPictureHint, pocketId } = userContent.content;

export default {
  key: "ProfileCard",
  content: {
    signedInAs: t({ de: "Angemeldet als", en: "Signed in as" }),
    changePicture,
    refreshPicture,
    refreshPictureHint,
    pocketId,
    role: enumsContent.content.role,
  },
} satisfies Dictionary;
