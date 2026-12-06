
import type { StudySession } from '../types/session'

export function getTotalStudyMinutes(sessions: StudySession[]) {
  return sessions.reduce(
    (total, session) => total + session.duration,
    0
  )
}

export function formatStudyTime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  if (hours === 0) return `${remaining}m`
  if (remaining === 0) return `${hours}h`

  return `${hours}h ${remaining}m`
}

export function getWeeklyActivity(sessions: StudySession[]) {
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

export function getStudyStreak(sessions: StudySession[]) {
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
