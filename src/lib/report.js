// Date-only strings remain UTC throughout; no local timezone conversion.
export function yearToDate(now = new Date()) {
  return {
    start: `${now.getUTCFullYear()}-01-01`,
    end: now.toISOString().slice(0, 10),
  };
}

export function validateRange(start, end) {
  const parse = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const time = Date.parse(`${value}T00:00:00Z`);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
      ? time : NaN;
  };
  const first = parse(start);
  const last = parse(end);
  if (!Number.isFinite(first) || !Number.isFinite(last)) return 'Choose valid start and end dates.';
  if (last < first) return 'End date must be on or after start date.';
  if ((last - first) / 86400000 >= 3660) return 'Choose a range of at most 3660 days.';
  return '';
}

export function activityBuckets(activity) {
  // Daily for short reports, monthly for longer ones. Never drop quiet days.
  if (activity.length <= 31) return activity;
  const months = new Map();
  for (const day of activity) {
    const month = day.date.slice(0, 7);
    months.set(month, (months.get(month) || 0) + day.count);
  }
  return Array.from(months, ([date, count]) => ({ date, count }));
}
