// author: Juraj Cechvala [xcechvj00]
export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // "YYYY-MM-DD"
  start: string; // "HH:MM"
  end: string; // "HH:MM"
  description: string;
  colorHex: string; // "#rrggbb"
}
