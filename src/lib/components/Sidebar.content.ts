import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../enums.content";
import navigationContent from "../navigation.content";
import userContent from "../user/user.content";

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
    profileMenu: t({ de: "Profil", en: "Profile" }),
    changePicture: userContent.content.changePicture,
    refreshPicture: userContent.content.refreshPicture,
  },
} satisfies Dictionary;
