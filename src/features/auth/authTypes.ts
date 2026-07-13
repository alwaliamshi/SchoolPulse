import type { Timestamp } from 'firebase/firestore'
import type { Permission, SchoolPulseRole } from './permissions'

export type UserStatus = 'active' | 'inactive' | 'pending' | 'suspended' | 'archived'

export interface SchoolPulseUserProfile {
  id: string
  authUid: string
  displayName: string
  email: string
  phoneNumber?: string
  photoUrl?: string
  role: SchoolPulseRole
  permissions?: Permission[]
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

