export interface StudentProfile {
  name: string
  college: string
  program: string
  semester: string
  bio: string
}

export const defaultProfile: StudentProfile = {
  name: 'Student',
  college: '',
  program: '',
  semester: '',
  bio: '',
}