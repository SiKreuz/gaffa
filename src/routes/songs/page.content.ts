import type { Dictionary } from "intlayer";

import navigationContent from "../../lib/navigation.content";

export default {
  key: "SongsPage",
  content: {
    songs: navigationContent.content.songs,
  },
} satisfies Dictionary;
