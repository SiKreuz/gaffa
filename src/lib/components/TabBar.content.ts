import type { Dictionary } from "intlayer";

import navigationContent from "../navigation.content";

const { mainNavigation, gigs, rehearsals, booking, calendar, tasks, more, overdue, due } =
  navigationContent.content;

export default {
  key: "TabBar",
  content: { mainNavigation, gigs, rehearsals, booking, calendar, tasks, more, overdue, due },
} satisfies Dictionary;
