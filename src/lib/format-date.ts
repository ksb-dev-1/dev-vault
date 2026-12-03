// "Nov 25, 2026"
// timeZone is fixed to UTC so the server and the browser always print the same
// text; different time zones would otherwise cause a React hydration mismatch.
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}
