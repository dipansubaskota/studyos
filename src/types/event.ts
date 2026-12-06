
export type EventCategory =
  | 'Exam'
  | 'Study'
  | 'Class'
  | 'Personal'
  | 'Other'

export interface AcademicEvent {
  id: string
  title: string
  date: string
  category: EventCategory
  description: string
  createdAt: string
}
