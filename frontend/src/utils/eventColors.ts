// author: Juraj Cechvala [xcechvj00]
export const EVENT_COLORS = [
  "#174548", // teal (predvolena)
  "#da2019", // cervena
  "#1367d5", // modra
  "#22c643", // zelena
  "#de7812", // oranzova
  "#5816bc", // fialova
  "#e12887", // ruzova
  "#4a4a4a", // siva
];
export const DEFAULT_EVENT_COLOR = EVENT_COLORS[0];

/** Tmavy alebo svetly text podla toho, ktory je na danej farbe citatelnejsi. */
export function textColorFor(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#f2f0ec";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#1a1a1a" : "#f2f0ec";
}