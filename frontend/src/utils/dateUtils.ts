export const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DD" (lokalny cas, nie UTC) */
export const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const isSameDay = (a: Date, b: Date) => toKey(a) === toKey(b);

/** 6 tyzdnov (42 dni) zacinajucich pondelkom, ako vo wireframe. */
export function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Po = 0
  return Array.from(
    { length: 42 },
    (_, i) => new Date(year, month, 1 - offset + i)
  );
}

export const monthTitle = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

export const weekdayName = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "long" });

/** "5. 10. 2026" */
export const formatDate = (d: Date) =>
  `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;

export const timeToMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
