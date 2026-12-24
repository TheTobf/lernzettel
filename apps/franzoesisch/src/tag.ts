const DAY = 86_400_000

/** Beginn des Lerntags: 4 Uhr morgens. Wer nach Mitternacht lernt, lernt noch für „gestern“. */
export function startOfDay(now = Date.now()) {
  const d = new Date(now)
  d.setHours(4, 0, 0, 0)
  if (d.getTime() > now) d.setDate(d.getDate() - 1)
  return d.getTime()
}

/** Beginn des nächsten Lerntags (auch über die Zeitumstellung hinweg 4 Uhr). */
export function naechsterTag(now = Date.now(), tage = 1) {
  const d = new Date(startOfDay(now))
  d.setDate(d.getDate() + tage)
  return d.getTime()
}

const zwei = (n: number) => String(n).padStart(2, '0')
/** Kalendertag in Ortszeit als YYYY-MM-DD. */
export const isoTag = (d: Date) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`

/** Lerntag als YYYY-MM-DD in Ortszeit. */
export const lerntag = (now = Date.now()) => isoTag(new Date(startOfDay(now)))

export { DAY }
