import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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
import {
  canUser,
  canUserAny,
  canUserAll,
  canUserInSchool,
} from './permissionResolver'

export function AuthProvider({ children }: { children: ReactNode }) {
  const authRequestId = useRef(0)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<SchoolPulseUserProfile | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (currentUser) => {
      const requestId = ++authRequestId.current

      setStatus('loading')
      setUser(currentUser)
      setProfile(null)
      setError(null)

      if (!currentUser) {
        setProfile(null)
        setStatus('unauthenticated')
        return
      }

      try {
        const currentProfile = await getUserProfile(currentUser.uid)

        if (requestId !== authRequestId.current) return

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
        if (requestId !== authRequestId.current) return

        setProfile(null)
        setStatus('unauthenticated')
        setError(authError instanceof Error ? authError.message : 'Unable to load SchoolPulse profile.')
      }
    })

    return () => {
      authRequestId.current += 1
      unsubscribe()
    }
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
      can: (permission) => Boolean(profile && canUser(profile, permission)),
      canAny: (requiredPermissions) =>
        Boolean(profile && canUserAny(profile, requiredPermissions)),
      canAll: (requiredPermissions) =>
        Boolean(profile && canUserAll(profile, requiredPermissions)),
      canInSchool: (permission, schoolId) =>
        Boolean(profile && canUserInSchool(profile, permission, schoolId)),
    }
  }, [error, profile, session, status, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

