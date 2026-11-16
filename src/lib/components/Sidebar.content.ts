import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";
import navigationContent from "../navigation.content";

const {
  mainNavigation,
  gigs,
  calendar,
  tasks,
  rehearsals,
  tours,
  songs,
  venues,
  settings,
  users,
  signOut,
  overdue,
} = navigationContent.content;

export default {
  key: "Sidebar",
  content: {
    mainNavigation,
    gigs,
    calendar,
    tasks,
    rehearsals,
    tours,
    songs,
    venues,
    settings,
    users,
    signOut,
    overdue,
    role: enumsContent.content.role,
  },
} satisfies Dictionary;
