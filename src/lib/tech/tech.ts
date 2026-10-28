import type { BacklineItemInput } from "./tech.schema";

export const defaultBackline: BacklineItemInput[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unclear",
  note: "",
}));
