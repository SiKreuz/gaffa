import type { Dictionary } from "intlayer";

import navigationContent from "../navigation.content";

const { mainNavigation, gigs, tours, songs, venues, more, overdue } = navigationContent.content;

export default {
  key: "TabBar",
  content: { mainNavigation, gigs, tours, songs, venues, more, overdue },
} satisfies Dictionary;
