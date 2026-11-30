import { catalogTools } from "./catalog";
import { catalogDeletions } from "./catalogDeletions";
import { gigDeletions } from "./gigDeletions";
import { gigLookupTools } from "./gigLookupTools";
import { gigTools } from "./gigTools";
import { ledgerTools } from "./ledgerTools";
import { rsvpTools } from "./rsvpTools";
import type { Tool } from "./tool";
import { uploadTools } from "./uploadTools";

export const tools: readonly Tool[] = [
  ...catalogTools,
  ...gigLookupTools,
  ...gigTools,
  ...rsvpTools,
  ...ledgerTools,
  ...catalogDeletions,
  ...gigDeletions,
  ...uploadTools,
];
