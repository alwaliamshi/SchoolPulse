import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import type { AuthSession, SchoolPulseUserProfile } from './authTypes'
import {
  getUserProfile,
  sendPasswordReset,
  signInWithEmail,
  signOutCurrentUser,
  subscribeToAuthState,
} from './authService'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext'
import { hasAllPermissions, hasAnyPermission, hasPermission } from './permissions'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<SchoolPulseUserProfile | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (currentUser) => {
      setStatus('loading')
      setUser(currentUser)
      setError(null)

      if (!currentUser) {
        setProfile(null)
        setStatus('unauthenticated')
        return
      }

      try {
        const currentProfile = await getUserProfile(currentUser.uid)

        if (!currentProfile || currentProfile.status !== 'active') {
          setProfile(null)
          setStatus('unauthenticated')
          setError('This SchoolPulse account is not active or has no profile.')
          await signOutCurrentUser()
          return
        }

        setProfile(currentProfile)
        setStatus('authenticated')
      } catch (authError) {
        setProfile(null)
        setStatus('unauthenticated')
        setError(authError instanceof Error ? authError.message : 'Unable to load SchoolPulse profile.')
      }
    })

    return unsubscribe
  }, [])

  const session = useMemo<AuthSession | null>(() => {
    if (!user || !profile) return null

    return {
      firebaseUserId: user.uid,
      email: user.email,
      profile,
    }
  }, [profile, user])

  const value = useMemo<AuthContextValue>(() => {
    const role = profile?.role

    return {
      status,
      session,
      user,
      profile,
      error,
      signIn: signInWithEmail,
      signOut: signOutCurrentUser,
      resetPassword: sendPasswordReset,
      hasRole: (roles) => Boolean(role && roles.includes(role)),
      can: (permission) => Boolean(role && hasPermission(role, permission)),
      canAny: (requiredPermissions) => Boolean(role && hasAnyPermission(role, requiredPermissions)),
      canAll: (requiredPermissions) => Boolean(role && hasAllPermissions(role, requiredPermissions)),
    }
  }, [error, profile, session, status, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

