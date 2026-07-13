import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type NextOrObserver,
  type User,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../../lib/firebase'
import type { SchoolPulseUserProfile, SignInCredentials } from './authTypes'
import { isSchoolPulseRole } from './permissions'

const userCollection = 'users'

const toUserProfile = (id: string, value: unknown): SchoolPulseUserProfile => {
  if (!value || typeof value !== 'object') {
    throw new Error('User profile is empty or invalid.')
  }

  const data = value as Record<string, unknown>

  if (typeof data.authUid !== 'string') {
    throw new Error('User profile is missing authUid.')
  }

  if (typeof data.displayName !== 'string') {
    throw new Error('User profile is missing displayName.')
  }

  if (typeof data.email !== 'string') {
    throw new Error('User profile is missing email.')
  }

  if (typeof data.role !== 'string' || !isSchoolPulseRole(data.role)) {
    throw new Error('User profile has an invalid SchoolPulse role.')
  }

  return {
    ...(data as Omit<SchoolPulseUserProfile, 'id'>),
    id,
    role: data.role,
  }
}

export const getUserProfile = async (authUid: string) => {
  const profileRef = doc(db, userCollection, authUid)
  const profileSnapshot = await getDoc(profileRef)

  if (!profileSnapshot.exists()) {
    return null
  }

  return toUserProfile(profileSnapshot.id, profileSnapshot.data())
}

export const signInWithEmail = async ({ email, password }: SignInCredentials, rememberSession = true) => {
  await setPersistence(auth, rememberSession ? browserLocalPersistence : browserSessionPersistence)

  const credential = await signInWithEmailAndPassword(auth, email, password)
  const profile = await getUserProfile(credential.user.uid)

  if (!profile) {
    await signOut(auth)
    throw new Error('No SchoolPulse profile is linked to this account.')
  }

  if (profile.status !== 'active') {
    await signOut(auth)
    throw new Error('This SchoolPulse account is not active.')
  }

  await setDoc(
    doc(db, userCollection, credential.user.uid),
    { lastLoginAt: serverTimestamp() },
    { merge: true },
  )

  return {
    firebaseUserId: credential.user.uid,
    email: credential.user.email,
    profile,
  }
}

export const signOutCurrentUser = () => signOut(auth)

export const sendPasswordReset = (email: string) => sendPasswordResetEmail(auth, email)

export const subscribeToAuthState = (observer: NextOrObserver<User>) =>
  onAuthStateChanged(auth, observer)
