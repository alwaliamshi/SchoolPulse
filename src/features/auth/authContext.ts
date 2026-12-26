import { createContext } from 'react'
import type { User } from 'firebase/auth'
import type { AuthSession, SchoolPulseUserProfile, SignInCredentials } from './authTypes'
import type { Permission, SchoolPulseRole } from './permissions'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  status: AuthStatus
  session: AuthSession | null
  user: User | null
  profile: SchoolPulseUserProfile | null
  error: string | null
  signIn: (credentials: SignInCredentials, rememberSession?: boolean) => Promise<AuthSession>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  hasRole: (roles: readonly SchoolPulseRole[]) => boolean
  can: (permission: Permission) => boolean
  canAny: (permissions: readonly Permission[]) => boolean
  canAll: (permissions: readonly Permission[]) => boolean
  canInSchool: (permission: Permission, schoolId: string) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)

