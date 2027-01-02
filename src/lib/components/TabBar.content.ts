import type { Dictionary } from "intlayer";

import navigationContent from "../navigation.content";

const {
  mainNavigation,
  gigs,
  rehearsals,
  booking,
  calendar,
  finances,
  tasks,
  more,
  overdue,
  due,
  unanswered,
} = navigationContent.content;

export default {
  key: "TabBar",
  content: {
    mainNavigation,
    gigs,
    rehearsals,
    booking,
    calendar,
    finances,
    tasks,
    more,
    overdue,
    due,
    unanswered,
  },
} satisfies Dictionary;
