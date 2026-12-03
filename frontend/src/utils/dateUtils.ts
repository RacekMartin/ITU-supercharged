// author: Juraj Cechvala [xcechvj00]
export const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DD" (lokalny cas, nie UTC) */
export const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const isSameDay = (a: Date, b: Date) => toKey(a) === toKey(b);

export const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Pondelok tyzdna, v ktorom je dany den. */
export const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

/** 7 dni od pondelka. */
export const getWeekDays = (monday: Date): Date[] =>
  Array.from({ length: 7 }, (_, i) => addDays(monday, i));

/** 6 tyzdnov (42 dni) zacinajucich pondelkom. */
export function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  return Array.from({ length: 42 }, (_, i) => addDays(startOfWeek(first), i));
}

export const monthTitle = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

/** "Oct 26 – Nov 1, 2026" */
export const weekTitle = (days: Date[]) => {
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(days[0])} – ${fmt(days[6])}, ${days[6].getFullYear()}`;
};

export const weekdayName = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "long" });

/** "5. 10. 2026" */
export const formatDate = (d: Date) =>
  `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;

export const timeToMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};