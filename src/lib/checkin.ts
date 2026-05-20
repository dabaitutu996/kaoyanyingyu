export function buildTodaySummary(checkin: {
  completedArticles: number
  completedPapers: number
} | null) {
  return {
    completedArticles: checkin?.completedArticles ?? 0,
    completedPapers: checkin?.completedPapers ?? 0,
    isDone: (checkin?.completedArticles ?? 0) > 0 || (checkin?.completedPapers ?? 0) > 0,
  }
}
