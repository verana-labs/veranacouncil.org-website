type RecordText = { title: string; detail?: string };

const PATTERNS: [RegExp, (m: string[]) => RecordText][] = [
  [
    /^Seed designation — (.+) seated as (.+) — (.+) \((\d+)\/(\d+)\)$/,
    ([, name, sector, region, nth, max]) => ({
      title: `${name} takes a seat`,
      detail: `${sector}, ${region}. Designated by the steward, ${nth} of at most ${max} such seats.`,
    }),
  ],
  [
    /^(.+) seated — (.+) — (.+)$/,
    ([, name, sector, region]) => ({
      title: `${name} takes a seat`,
      detail: `${sector}, ${region}.`,
    }),
  ],
  [
    /^Admission ballot open — (.+) — (.+)$/,
    ([, sector, region]) => ({
      title: "Admission ballot open",
      detail: `${sector}, ${region}.`,
    }),
  ],
  [
    /^Admission ballot result — (.+) accepted \((\d+)\/(\d+), threshold (\d+)\)$/,
    ([, name, accepts, electorate, threshold]) => ({
      title: `${name} is accepted`,
      detail: `${accepts} of ${electorate} members voted in favour. ${threshold} needed.`,
    }),
  ],
  [
    /^Admission ballot closed — (.+) — (.+): candidate not admitted \((\d+)\/(\d+) accept, threshold (\d+)\)$/,
    ([, sector, region, accepts, electorate, threshold]) => ({
      title: "Candidate not admitted",
      detail: `${sector}, ${region}. ${accepts} of ${electorate} members voted in favour. ${threshold} needed.`,
    }),
  ],
  [
    /^Observer accepted — (.+)$/,
    ([, name]) => ({ title: `${name} becomes an Observer` }),
  ],
];

export function recordText(stored: string): RecordText {
  for (const [pattern, format] of PATTERNS) {
    const match = stored.match(pattern);
    if (match) return format(match);
  }
  return { title: stored.replaceAll(" — ", ", ") };
}

const RECORD_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function recordDate(d: Date) {
  return RECORD_DATE.format(d);
}
