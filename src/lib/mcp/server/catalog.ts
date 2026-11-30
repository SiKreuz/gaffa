import { actTools } from "./actTools";
import { contactTools } from "./contactTools";
import { festivalTools } from "./festivalTools";
import { lookupTools } from "./lookupTools";
import { tourTools } from "./tourTools";
import { venueTools } from "./venueTools";

export const catalogTools = [
  ...lookupTools,
  ...venueTools,
  ...actTools,
  ...contactTools,
  ...festivalTools,
  ...tourTools,
];
