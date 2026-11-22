import type { Dictionary } from "intlayer";

import navigationContent from "../navigation.content";

const { mainNavigation, gigs, booking, calendar, tasks, tours, venues, more, overdue, due } =
  navigationContent.content;

export default {
  key: "TabBar",
  content: { mainNavigation, gigs, booking, calendar, tasks, tours, venues, more, overdue, due },
} satisfies Dictionary;
