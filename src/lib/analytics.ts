
import type { StudySession } from '../types/session'

export type AnalyticsPeriod = '7' | '30' | 'all'

// Calculate total study minutes
export function getTotalStudyMinutes(
  sessions: StudySession[]
) {
  return sessions.reduce(
    (total, session) => total + session.duration,
    0
  )
}

// Format study duration
export function formatStudyTime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  if (hours === 0) return `${remaining}m`
  if (remaining === 0) return `${hours}h`

  return `${hours}h ${remaining}m`
}

// Calculate weekly study activity
export function getWeeklyActivity(
  sessions: StudySession[]
) {
  const today = new Date()
  const monday = new Date(today)

  monday.setDate(
    today.getDate() - ((today.getDay() + 6) % 7)
  )

  monday.setHours(0, 0, 0, 0)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)

    const minutes = sessions
      .filter(
        session =>
          new Date(session.completedAt).toDateString() ===
          date.toDateString()
      )
      .reduce(
        (total, session) => total + session.duration,
        0
      )

    return {
      day: date.toLocaleDateString('en-US', {
        weekday: 'short',
      }),
      minutes,
    }
  })
}

// Calculate current study streak
export function getStudyStreak(
  sessions: StudySession[]
) {
  const studyDays = new Set(
    sessions.map(session =>
      new Date(session.completedAt).toDateString()
    )
  )

  const date = new Date()
  let streak = 0

  if (!studyDays.has(date.toDateString())) {
    date.setDate(date.getDate() - 1)
  }

  while (studyDays.has(date.toDateString())) {
    streak++
    date.setDate(date.getDate() - 1)
  }

  return streak
}

// Filter sessions by selected period
export function filterSessions(
  sessions: StudySession[],
  period: AnalyticsPeriod
) {
  if (period === 'all') return sessions

  const start = new Date()

  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - Number(period) + 1)

  return sessions.filter(
    session => new Date(session.completedAt) >= start
  )
}

// Calculate daily study activity
export function getDailyActivity(
  sessions: StudySession[],
  days: number
) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date()

    date.setDate(
      date.getDate() - days + index + 1
    )

    const minutes = sessions
      .filter(
        session =>
          new Date(session.completedAt).toDateString() ===
          date.toDateString()
      )
      .reduce(
        (total, session) => total + session.duration,
        0
      )

    return {
      day: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      minutes,
    }
  })
}

// Calculate average focus session duration
export function getAverageSession(
  sessions: StudySession[]
) {
  if (sessions.length === 0) return 0

  return Math.round(
    getTotalStudyMinutes(sessions) / sessions.length
  )
}

// Find the most productive study day
export function getBestStudyDay(
  sessions: StudySession[]
) {
  const totals: Record<string, number> = {}

  sessions.forEach(session => {
    const day = new Date(
      session.completedAt
    ).toDateString()

    totals[day] =
      (totals[day] || 0) + session.duration
  })

  const best = Object.entries(totals).sort(
    (a, b) => b[1] - a[1]
  )[0]

  return best
    ? { date: best[0], minutes: best[1] }
    : null
}
