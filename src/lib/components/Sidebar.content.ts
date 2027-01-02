import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";
import navigationContent from "../navigation.content";
import userContent from "../user/user.content";

const {
  mainNavigation,
  gigs,
  booking,
  calendar,
  finances,
  tasks,
  rehearsals,
  tours,
  cars,
  songs,
  venues,
  acts,
  festivals,
  contacts,
  organisation,
  library,
  settings,
  users,
  connections,
  signOut,
  overdue,
  due,
  unanswered,
} = navigationContent.content;

export default {
  key: "Sidebar",
  content: {
    mainNavigation,
    gigs,
    booking,
    calendar,
    finances,
    tasks,
    rehearsals,
    tours,
    cars,
    songs,
    venues,
    acts,
    festivals,
    contacts,
    organisation,
    library,
    settings,
    users,
    connections,
    signOut,
    overdue,
    due,
    unanswered,
    role: enumsContent.content.role,
    profileMenu: t({ de: "Profil", en: "Profile" }),
    changePicture: userContent.content.changePicture,
    refreshPicture: userContent.content.refreshPicture,
  },
} satisfies Dictionary;
