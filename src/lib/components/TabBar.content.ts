import type { Dictionary } from "intlayer";

import navigationContent from "../navigation.content";

const { mainNavigation, gigs, calendar, tasks, tours, venues, more, overdue } =
  navigationContent.content;

export default {
  key: "TabBar",
  content: { mainNavigation, gigs, calendar, tasks, tours, venues, more, overdue },
} satisfies Dictionary;
