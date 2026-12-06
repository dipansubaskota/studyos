
export type Priority = 'Low' | 'Medium' | 'High'

export interface Assignment {
  id: string
  title: string
  subject: string
  dueDate: string
  priority: Priority
  completed: boolean
  createdAt: string
}
