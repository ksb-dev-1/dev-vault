// short: "Nov 25, 2026" (item cards)
// long:  "November 25, 2026" (item drawer)
// timeZone is fixed to UTC so the server and the browser always print the same
// text; different time zones would otherwise cause a React hydration mismatch.
// The formatters are created once here, not on every call.
const formatters = {
  short: new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }),
  long: new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }),
};

export function formatDate(
  date: Date,
  style: keyof typeof formatters = "short",
): string {
  return formatters[style].format(date);
}
