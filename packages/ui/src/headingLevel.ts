import { createContext } from "svelte";

export type HeadingLevel = 2 | 3;

const [getHeadingLevel, setHeadingLevel, hasHeadingLevel] = createContext<HeadingLevel>();

export { setHeadingLevel };

export function headingLevel(): HeadingLevel {
  return hasHeadingLevel() ? getHeadingLevel() : 2;
}
