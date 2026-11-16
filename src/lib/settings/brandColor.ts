export const defaultBrandColor = "#933D83";

export const brandColorPattern = /^#[\da-f]{6}$/iu;

export type BrandTone = { hue: number; chroma: number };

const defaultHue = 335;
const maxChroma = 0.144;
const minChroma = 0.04;
const greyChroma = 0.02;
const accentLightness = 0.5;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

function linearChannel(hex: string, offset: number): number {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

// Linear sRGB → OKLab, matrices from Björn Ottosson's OKLab definition.
function oklab(hex: string): { greenRed: number; blueYellow: number } {
  const red = linearChannel(hex, 1);
  const green = linearChannel(hex, 3);
  const blue = linearChannel(hex, 5);
  const long = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const medium = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const short = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return {
    greenRed: 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
    blueYellow: 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short,
  };
}

export function brandTone(hex: string): BrandTone {
  const { greenRed, blueYellow } = oklab(hex);
  const chroma = Math.hypot(greenRed, blueYellow);
  const hue = chroma < greyChroma ? defaultHue : (Math.atan2(blueYellow, greenRed) * 180) / Math.PI;
  return {
    hue: Math.round((hue + 360) % 360),
    chroma: round(Math.min(maxChroma, Math.max(minChroma, chroma)), 3),
  };
}

export function brandProperties(hex: string): [string, string][] {
  const { hue, chroma } = brandTone(hex);
  return [
    ["--brand-hue", String(hue)],
    ["--brand-chroma-scale", String(round(chroma / maxChroma, 3))],
  ];
}

export function brandStyle(hex: string): string {
  return brandProperties(hex)
    .map(([name, value]) => `${name}: ${value}`)
    .join("; ");
}

export function accentColor(hex: string): string {
  const { hue, chroma } = brandTone(hex);
  return `oklch(${accentLightness} ${chroma} ${hue})`;
}

export function discordColor(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}

function gammaChannel(linear: number): string {
  const value = Math.min(1, Math.max(0, linear));
  const encoded = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
  return Math.round(encoded * 255)
    .toString(16)
    .padStart(2, "0");
}

// OKLab → linear sRGB, the inverse matrices from Björn Ottosson's OKLab definition.
export function accentHex(hex: string): string {
  const { hue, chroma } = brandTone(hex);
  const greenRed = chroma * Math.cos((hue * Math.PI) / 180);
  const blueYellow = chroma * Math.sin((hue * Math.PI) / 180);
  const long = (accentLightness + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3;
  const medium = (accentLightness - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3;
  const short = (accentLightness - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3;
  const red = 4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short;
  const green = -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short;
  const blue = -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short;
  return `#${gammaChannel(red)}${gammaChannel(green)}${gammaChannel(blue)}`;
}
