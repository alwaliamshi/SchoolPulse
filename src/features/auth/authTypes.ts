import type { Timestamp } from 'firebase/firestore'
import type { SchoolPulseRole, TeacherWorkflowPermission } from './permissions'

export const userStatuses = [
  'active',
  'inactive',
  'pending',
  'suspended',
  'archived',
] as const

export type UserStatus = typeof userStatuses[number]

export interface SchoolPulseUserProfile {
  id: string
  authUid: string
  displayName: string
  email: string
  phoneNumber?: string
  photoUrl?: string
  role: SchoolPulseRole
  permissions?: TeacherWorkflowPermission[]
  schoolId?: string
  teacherId?: string
  studentId?: string
  linkedStudentIds?: string[]
  status: UserStatus
  createdAt?: Timestamp
  updatedAt?: Timestamp
  lastLoginAt?: Timestamp
}

export interface AuthSession {
  firebaseUserId: string
  email: string | null
  profile: SchoolPulseUserProfile
}

export interface SignInCredentials {
  email: string
  password: string
}

