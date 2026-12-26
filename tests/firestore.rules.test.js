import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, beforeEach, test } from 'node:test'
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing'

const projectId = 'demo-schoolpulse-local'
const userId = 'user-a'
const otherUserId = 'user-b'
const teacherCollectionNames = [
  'teacherRecords',
  'teacherDrafts',
  'teacherSubmissions',
  'teacherReviewEvents',
  'teacherPublicProfiles',
  'teacherAuditEvents',
  'teacherDocuments',
]
const profile = (uid, overrides = {}) => ({
  authUid: uid,
  displayName: `Test ${uid}`,
  email: `${uid}@example.test`,
  role: 'teacher',
  status: 'active',
  schoolId: 'school-a',
  lastLoginAt: Timestamp.fromDate(new Date('2026-01-01T00:00:00Z')),
  ...overrides,
})
const canonicalTeacher = (teacherId, overrides = {}) => ({
  teacherId,
  schoolId: 'gss-damaturu',
  officialRosterSerial: 999,
  canonicalName: 'Test Teacher',
  department: 'Science',
  subject: 'Biology',
  biography: 'Test biography',
  verificationStatus: 'verified',
  publicationStatus: 'unpublished',
  archiveStatus: 'active',
  ...overrides,
})
const publicTeacherProfile = (overrides = {}) => ({
  name: 'Test Teacher',
  department: 'Science',
  subject: 'Biology',
  biography: 'Test biography',
  ...overrides,
})
const teacherDraft = (teacherId, ownerUid, overrides = {}) => ({
  teacherId,
  ownerUid,
  schoolId: 'gss-damaturu',
  department: 'Science',
  subject: 'Biology',
  biography: 'Test biography',
  ...overrides,
})
const teacherCollectionFixture = (collectionName) => {
  const fixtures = {
    teacherRecords: canonicalTeacher('teacher-a', {
      schoolId: 'gss-damaturu',
      publicationStatus: 'unpublished',
    }),
    teacherDrafts: teacherDraft('teacher-a', 'draft-fixture-owner'),
    teacherSubmissions: {
      teacherId: 'teacher-a',
      ownerUid: 'draft-fixture-owner',
      schoolId: 'gss-damaturu',
      status: 'submitted',
      snapshot: { department: 'Science', subject: 'Biology', biography: 'Test biography' },
    },
    teacherReviewEvents: {
      submissionId: 'test-submission',
      schoolId: 'gss-damaturu',
      action: 'reviewed',
      actorUid: 'review-fixture-user',
    },
    teacherPublicProfiles: publicTeacherProfile(),
    teacherAuditEvents: {
      schoolId: 'gss-damaturu',
      actorUid: 'audit-fixture-user',
      action: 'test_event',
    },
    teacherDocuments: {
      teacherId: 'teacher-a',
      schoolId: 'gss-damaturu',
      storagePath: 'test-only/private-document',
    },
  }

  return fixtures[collectionName]
}

const seedTrustedData = (write) =>
  testEnv.withSecurityRulesDisabled(async (context) => write(context.firestore()))

const seedUser = (uid, overrides = {}) =>
  seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'users', uid), profile(uid, overrides)),
  )

const seedTeacher = (teacherId, overrides = {}) =>
  seedTrustedData((firestore) =>
    setDoc(
      doc(firestore, 'teacherRecords', teacherId),
      canonicalTeacher(teacherId, overrides),
    ),
  )

let testEnv

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  })
})

beforeEach(async () => {
  await testEnv.clearFirestore()
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const firestore = context.firestore()
    await setDoc(doc(firestore, 'users', userId), profile(userId))
    await setDoc(doc(firestore, 'users', otherUserId), profile(otherUserId))
    await setDoc(
      doc(firestore, 'users', 'draft-fixture-owner'),
      profile('draft-fixture-owner', {
        schoolId: 'gss-damaturu',
        teacherId: 'teacher-a',
        permissions: ['teacher.drafts.own.manage'],
      }),
    )
    await setDoc(doc(firestore, 'roles', 'teacher'), { title: 'Teacher' })
    await setDoc(doc(firestore, 'students', 'student-a'), { schoolId: 'school-a' })

    await setDoc(
      doc(firestore, 'teacherRecords', 'teacher-a'),
      teacherCollectionFixture('teacherRecords'),
    )
    for (const collectionName of teacherCollectionNames) {
      if (collectionName === 'teacherRecords') continue
      await setDoc(doc(firestore, collectionName, 'teacher-a'), {
        ...teacherCollectionFixture(collectionName),
      })
    }
  })
})

after(async () => {
  await testEnv?.cleanup()
})

test('authenticated user can read their own profile', async () => {
  const alice = testEnv.authenticatedContext(userId)
  const firestore = alice.firestore()
  await assertSucceeds(getDoc(doc(firestore, 'users', userId)))
  await assertFails(setDoc(doc(firestore, 'users', 'new-user'), profile('new-user')))
  await assertFails(deleteDoc(doc(firestore, 'users', userId)))
})

test('authenticated user cannot read another profile or list users', async () => {
  const alice = testEnv.authenticatedContext(userId)
  const firestore = alice.firestore()
  await assertFails(getDoc(doc(firestore, 'users', otherUserId)))
  await assertFails(getDocs(collection(firestore, 'users')))
})

test('authenticated user can update only their own lastLoginAt to a timestamp', async () => {
  const alice = testEnv.authenticatedContext(userId)
  await assertSucceeds(
    updateDoc(doc(alice.firestore(), 'users', userId), {
      lastLoginAt: Timestamp.now(),
    }),
  )
  await assertFails(
    updateDoc(doc(alice.firestore(), 'users', otherUserId), {
      lastLoginAt: Timestamp.now(),
    }),
  )
})

test('authenticated user cannot set lastLoginAt to a non-timestamp', async () => {
  const alice = testEnv.authenticatedContext(userId)
  await assertFails(
    updateDoc(doc(alice.firestore(), 'users', userId), {
      lastLoginAt: 'not-a-timestamp',
    }),
  )
})

test('authenticated user cannot change protected profile fields', async () => {
  const alice = testEnv.authenticatedContext(userId)
  const protectedChanges = {
    role: 'master_admin',
    status: 'suspended',
    permissions: ['platform.manage'],
    schoolId: 'school-b',
    teacherId: 'teacher-b',
    authUid: 'user-b',
    studentId: 'student-b',
    linkedStudentIds: ['student-b'],
    verificationStatus: 'verified',
  }

  for (const [field, value] of Object.entries(protectedChanges)) {
    await assertFails(
      updateDoc(doc(alice.firestore(), 'users', userId), { [field]: value }),
    )
  }
})

for (const collectionName of teacherCollectionNames) {
  test(`unauthenticated users cannot access ${collectionName}`, async () => {
    const firestore = testEnv.unauthenticatedContext().firestore()
    const existingRef = doc(firestore, collectionName, 'teacher-a')
    const newRef = doc(firestore, collectionName, 'unauthenticated-write')

    await assertFails(getDoc(existingRef))
    await assertFails(getDocs(collection(firestore, collectionName)))
    await assertFails(setDoc(newRef, { schoolId: 'school-a' }))
    await assertFails(updateDoc(existingRef, { schoolId: 'school-b' }))
    await assertFails(deleteDoc(existingRef))
  })

  test(`authenticated users cannot access ${collectionName}`, async () => {
    const firestore = testEnv.authenticatedContext(userId).firestore()
    const existingRef = doc(firestore, collectionName, 'teacher-a')
    const newRef = doc(firestore, collectionName, 'unauthorized-write')

    await assertFails(getDoc(existingRef))
    await assertFails(getDocs(collection(firestore, collectionName)))
    await assertFails(setDoc(newRef, { schoolId: 'school-a' }))
    await assertFails(updateDoc(existingRef, { schoolId: 'school-b' }))
    await assertFails(deleteDoc(existingRef))
  })
}

test('authenticated user cannot read or write role documents', async () => {
  const alice = testEnv.authenticatedContext(userId)
  const roleRef = doc(alice.firestore(), 'roles', 'teacher')
  await assertFails(getDoc(roleRef))
  await assertFails(setDoc(roleRef, { title: 'Changed' }))
  await assertFails(updateDoc(roleRef, { title: 'Changed' }))
  await assertFails(deleteDoc(roleRef))
})

test('authenticated user cannot read or write unrelated student documents', async () => {
  const alice = testEnv.authenticatedContext(userId)
  const studentRef = doc(alice.firestore(), 'students', 'student-a')
  await assertFails(getDoc(studentRef))
  await assertFails(setDoc(doc(alice.firestore(), 'students', 'student-b'), {}))
  await assertFails(updateDoc(studentRef, { schoolId: 'school-b' }))
  await assertFails(deleteDoc(studentRef))
})

test('unauthenticated user cannot read or write user profiles', async () => {
  const unauthenticated = testEnv.unauthenticatedContext()
  const firestore = unauthenticated.firestore()
  await assertFails(getDoc(doc(firestore, 'users', userId)))
  await assertFails(setDoc(doc(firestore, 'users', 'user-c'), profile('user-c')))
  await assertFails(
    updateDoc(doc(firestore, 'users', userId), { lastLoginAt: Timestamp.now() }),
  )
})

test('a private-record reader can only read records in the assigned pilot school', async () => {
  await seedUser('record-reader', {
    schoolId: 'gss-damaturu',
    permissions: ['teacher.records.private.read'],
  })
  await seedTeacher('pilot-teacher')
  await seedTeacher('other-school-teacher', { schoolId: 'school-b' })

  const firestore = testEnv.authenticatedContext('record-reader').firestore()
  await assertSucceeds(getDoc(doc(firestore, 'teacherRecords', 'pilot-teacher')))
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'other-school-teacher')))
  await assertSucceeds(
    getDocs(
      query(
        collection(firestore, 'teacherRecords'),
        where('schoolId', '==', 'gss-damaturu'),
      ),
    ),
  )
  await assertFails(
    getDocs(
      query(
        collection(firestore, 'teacherRecords'),
        where('schoolId', '==', 'school-b'),
      ),
    ),
  )
})

test('a missing user profile cannot authorize private-record access', async () => {
  const firestore = testEnv.authenticatedContext('missing-profile').firestore()
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'teacher-a')))
})

test('a same-school user without an explicit permission cannot read private records', async () => {
  await seedUser('no-permission-reader', {
    schoolId: 'gss-damaturu',
    permissions: [],
  })

  const firestore = testEnv.authenticatedContext('no-permission-reader').firestore()
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'teacher-a')))
})

test('a mismatched authUid cannot authorize private-record access', async () => {
  await seedUser('mismatched-user', {
    authUid: 'different-auth-uid',
    schoolId: 'gss-damaturu',
    permissions: ['teacher.records.private.read'],
  })

  const firestore = testEnv.authenticatedContext('mismatched-user').firestore()
  await assertFails(getDoc(doc(firestore, 'users', 'mismatched-user')))
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'teacher-a')))
})

test('an inactive user cannot access private teacher records', async () => {
  await seedUser('inactive-reader', {
    status: 'inactive',
    schoolId: 'gss-damaturu',
    permissions: ['teacher.records.private.read'],
  })

  const firestore = testEnv.authenticatedContext('inactive-reader').firestore()
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'teacher-a')))
})

test('broad school permissions do not grant private teacher-record access', async () => {
  await seedUser('broad-permission-user', {
    schoolId: 'gss-damaturu',
    permissions: ['school.users.manage', 'school.staff.manage'],
  })

  const firestore = testEnv.authenticatedContext('broad-permission-user').firestore()
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'teacher-a')))
})

test('teacher permissions cannot be used outside the assigned school', async () => {
  await seedUser('wrong-school-reader', {
    schoolId: 'school-b',
    permissions: ['teacher.records.private.read'],
  })
  await seedTeacher('pilot-teacher')

  const firestore = testEnv.authenticatedContext('wrong-school-reader').firestore()
  await assertFails(getDoc(doc(firestore, 'teacherRecords', 'pilot-teacher')))
})

test('a verified teacher can create, read, and edit only their own allowed draft fields', async () => {
  await seedUser('verified-teacher-user', {
    schoolId: 'gss-damaturu',
    teacherId: 'verified-teacher',
    permissions: ['teacher.drafts.own.manage'],
  })
  await seedTeacher('verified-teacher')
  await seedTeacher('another-verified-teacher')

  const firestore = testEnv.authenticatedContext('verified-teacher-user').firestore()
  const draftRef = doc(firestore, 'teacherDrafts', 'verified-teacher')
  await assertSucceeds(setDoc(draftRef, teacherDraft('verified-teacher', 'verified-teacher-user')))
  await assertSucceeds(getDoc(draftRef))
  await assertFails(getDocs(collection(firestore, 'teacherDrafts')))
  await assertSucceeds(updateDoc(draftRef, { biography: 'Updated test biography' }))
  await assertFails(updateDoc(draftRef, { schoolId: 'school-b' }))
  await assertFails(updateDoc(draftRef, { ownerUid: 'different-user' }))
  await assertFails(updateDoc(draftRef, { teacherId: 'different-teacher' }))
  await assertFails(updateDoc(draftRef, { verificationStatus: 'verified' }))
  await assertFails(
    setDoc(
      doc(firestore, 'teacherDrafts', 'another-verified-teacher'),
      teacherDraft('another-verified-teacher', 'verified-teacher-user'),
    ),
  )
  await assertFails(deleteDoc(draftRef))
})

test('an unverified teacher cannot create or access a draft', async () => {
  await seedUser('unverified-teacher-user', {
    schoolId: 'gss-damaturu',
    teacherId: 'unverified-teacher',
    permissions: ['teacher.drafts.own.manage'],
  })
  await seedTeacher('unverified-teacher', { verificationStatus: 'unverified' })

  const firestore = testEnv.authenticatedContext('unverified-teacher-user').firestore()
  const draftRef = doc(firestore, 'teacherDrafts', 'unverified-teacher')
  await assertFails(setDoc(draftRef, teacherDraft('unverified-teacher', 'unverified-teacher-user')))
  await assertFails(getDoc(draftRef))
})

test('a teacher cannot read or change another teacher draft', async () => {
  await seedUser('draft-owner', {
    schoolId: 'gss-damaturu',
    teacherId: 'owned-teacher',
    permissions: ['teacher.drafts.own.manage'],
  })
  await seedTeacher('owned-teacher')
  await seedTeacher('other-teacher')
  await seedTrustedData((firestore) =>
    setDoc(
      doc(firestore, 'teacherDrafts', 'other-teacher'),
      teacherDraft('other-teacher', 'other-teacher-user'),
    ),
  )

  const firestore = testEnv.authenticatedContext('draft-owner').firestore()
  const otherDraft = doc(firestore, 'teacherDrafts', 'other-teacher')
  await assertFails(getDoc(otherDraft))
  await assertFails(updateDoc(otherDraft, { biography: 'Tampered' }))
})

test('draft access requires a matching canonical ID, active archive state, and pilot school', async () => {
  const cases = [
    {
      uid: 'canonical-id-mismatch',
      teacherId: 'canonical-id-mismatch',
      record: { teacherId: 'different-record-id' },
    },
    {
      uid: 'inactive-canonical-record',
      teacherId: 'inactive-canonical-record',
      record: { archiveStatus: 'inactive' },
    },
    {
      uid: 'archived-canonical-record',
      teacherId: 'archived-canonical-record',
      record: { archiveStatus: 'archived' },
    },
    {
      uid: 'wrong-school-canonical-record',
      teacherId: 'wrong-school-canonical-record',
      record: { schoolId: 'school-b' },
    },
  ]

  for (const testCase of cases) {
    await seedUser(testCase.uid, {
      schoolId: 'gss-damaturu',
      teacherId: testCase.teacherId,
      permissions: ['teacher.drafts.own.manage'],
    })
    await seedTeacher(testCase.teacherId, testCase.record)

    const firestore = testEnv.authenticatedContext(testCase.uid).firestore()
    await assertFails(
      setDoc(
        doc(firestore, 'teacherDrafts', testCase.teacherId),
        teacherDraft(testCase.teacherId, testCase.uid),
      ),
    )
  }
})

test('canonical teacher identity and lifecycle fields cannot be changed by clients', async () => {
  await seedUser('record-manager', {
    schoolId: 'gss-damaturu',
    permissions: [
      'teacher.records.private.read',
      'teacher.records.manage',
      'teacher.identity.verify',
      'teacher.records.archive',
    ],
  })
  await seedTeacher('protected-teacher')

  const firestore = testEnv.authenticatedContext('record-manager').firestore()
  const recordRef = doc(firestore, 'teacherRecords', 'protected-teacher')
  await assertSucceeds(getDoc(recordRef))
  for (const [field, value] of Object.entries({
    teacherId: 'another-teacher',
    schoolId: 'school-b',
    officialRosterSerial: 1000,
    canonicalName: 'Forged Name',
    verificationStatus: 'verified',
    publicationStatus: 'published',
    archiveStatus: 'archived',
  })) {
    await assertFails(updateDoc(recordRef, { [field]: value }))
  }
  await assertFails(deleteDoc(recordRef))
})

test('direct client submission remains denied even with the own-submission permission', async () => {
  await seedUser('submitter', {
    schoolId: 'gss-damaturu',
    teacherId: 'submitter-teacher',
    permissions: ['teacher.drafts.own.manage', 'teacher.submissions.own.create'],
  })
  await seedTeacher('submitter-teacher')

  const firestore = testEnv.authenticatedContext('submitter').firestore()
  await assertFails(
    setDoc(doc(firestore, 'teacherSubmissions', 'client-submission'), {
      teacherId: 'submitter-teacher',
      ownerUid: 'submitter',
      schoolId: 'gss-damaturu',
      status: 'submitted',
      snapshot: teacherDraft('submitter-teacher', 'submitter'),
    }),
  )
})

test('reviewers can read in-scope submissions but cannot create, rewrite, or delete them', async () => {
  await seedUser('reviewer', {
    schoolId: 'gss-damaturu',
    permissions: ['teacher.submissions.review', 'teacher.submissions.approve'],
  })
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherSubmissions', 'submitted-version'), {
      teacherId: 'reviewed-teacher',
      ownerUid: 'teacher-user',
      schoolId: 'gss-damaturu',
      status: 'submitted',
      snapshot: { biography: 'Immutable snapshot' },
    }),
  )
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherSubmissions', 'other-school-submission'), {
      teacherId: 'other-school-teacher',
      ownerUid: 'other-teacher-user',
      schoolId: 'school-b',
      status: 'submitted',
      snapshot: { biography: 'Other school' },
    }),
  )

  const firestore = testEnv.authenticatedContext('reviewer').firestore()
  const submissionRef = doc(firestore, 'teacherSubmissions', 'submitted-version')
  await assertSucceeds(getDoc(submissionRef))
  await assertSucceeds(
    getDocs(
      query(
        collection(firestore, 'teacherSubmissions'),
        where('schoolId', '==', 'gss-damaturu'),
      ),
    ),
  )
  await assertFails(
    getDocs(
      query(
        collection(firestore, 'teacherSubmissions'),
        where('schoolId', '==', 'school-b'),
      ),
    ),
  )
  await assertFails(getDocs(collection(firestore, 'teacherSubmissions')))
  await assertFails(setDoc(doc(firestore, 'teacherSubmissions', 'new-submission'), {}))
  await assertFails(updateDoc(submissionRef, { status: 'approved' }))
  await assertFails(updateDoc(submissionRef, { 'snapshot.biography': 'Changed' }))
  await assertFails(deleteDoc(submissionRef))
})

test('review events are readable by in-scope reviewers but client writes are denied', async () => {
  await seedUser('review-event-reader', {
    schoolId: 'gss-damaturu',
    permissions: ['teacher.submissions.review'],
  })
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherReviewEvents', 'review-event'), {
      schoolId: 'gss-damaturu',
      submissionId: 'submitted-version',
      action: 'reviewed',
    }),
  )
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherReviewEvents', 'other-school-review-event'), {
      schoolId: 'school-b',
      submissionId: 'other-school-submission',
      action: 'reviewed',
    }),
  )

  const firestore = testEnv.authenticatedContext('review-event-reader').firestore()
  const eventRef = doc(firestore, 'teacherReviewEvents', 'review-event')
  await assertSucceeds(getDoc(eventRef))
  await assertSucceeds(
    getDocs(
      query(
        collection(firestore, 'teacherReviewEvents'),
        where('schoolId', '==', 'gss-damaturu'),
      ),
    ),
  )
  await assertFails(
    getDocs(
      query(
        collection(firestore, 'teacherReviewEvents'),
        where('schoolId', '==', 'school-b'),
      ),
    ),
  )
  await assertFails(getDocs(collection(firestore, 'teacherReviewEvents')))
  await assertFails(setDoc(doc(firestore, 'teacherReviewEvents', 'forged-event'), {}))
  await assertFails(updateDoc(eventRef, { action: 'approved' }))
  await assertFails(deleteDoc(eventRef))
})

test('audit readers can read in-scope audit events but clients cannot write them', async () => {
  await seedUser('audit-reader', {
    schoolId: 'gss-damaturu',
    permissions: ['teacher.audit.read'],
  })
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherAuditEvents', 'audit-event'), {
      schoolId: 'gss-damaturu',
      actorUid: 'trusted-service',
      action: 'profile_published',
    }),
  )
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherAuditEvents', 'other-school-audit-event'), {
      schoolId: 'school-b',
      actorUid: 'trusted-service',
      action: 'profile_published',
    }),
  )

  const firestore = testEnv.authenticatedContext('audit-reader').firestore()
  const eventRef = doc(firestore, 'teacherAuditEvents', 'audit-event')
  await assertSucceeds(getDoc(eventRef))
  await assertSucceeds(
    getDocs(
      query(
        collection(firestore, 'teacherAuditEvents'),
        where('schoolId', '==', 'gss-damaturu'),
      ),
    ),
  )
  await assertFails(
    getDocs(
      query(
        collection(firestore, 'teacherAuditEvents'),
        where('schoolId', '==', 'school-b'),
      ),
    ),
  )
  await assertFails(getDocs(collection(firestore, 'teacherAuditEvents')))
  await assertFails(setDoc(doc(firestore, 'teacherAuditEvents', 'forged-event'), {}))
  await assertFails(updateDoc(eventRef, { actorUid: 'attacker' }))
  await assertFails(deleteDoc(eventRef))
})

test('anonymous users can read only an exact, published public projection', async () => {
  await seedTeacher('published-teacher', {
    publicationStatus: 'published',
  })
  await seedTrustedData((firestore) =>
    setDoc(
      doc(firestore, 'teacherPublicProfiles', 'published-teacher'),
      publicTeacherProfile(),
    ),
  )

  const firestore = testEnv.unauthenticatedContext().firestore()
  const snapshot = await assertSucceeds(
    getDoc(doc(firestore, 'teacherPublicProfiles', 'published-teacher')),
  )
  assert.deepEqual(
    Object.keys(snapshot.data()).sort(),
    ['biography', 'department', 'name', 'subject'],
  )
  await assertFails(getDocs(collection(firestore, 'teacherPublicProfiles')))
  await assertFails(
    setDoc(doc(firestore, 'teacherPublicProfiles', 'client-profile'), publicTeacherProfile()),
  )
})

test('unpublished, unverified, archived, or extra-field public profiles are denied', async () => {
  await seedTeacher('unpublished-teacher', { publicationStatus: 'unpublished' })
  await seedTeacher('unverified-public-teacher', {
    verificationStatus: 'unverified',
    publicationStatus: 'published',
  })
  await seedTeacher('archived-public-teacher', {
    publicationStatus: 'published',
    archiveStatus: 'archived',
  })
  await seedTeacher('extra-field-teacher', { publicationStatus: 'published' })

  await seedTrustedData(async (firestore) => {
    await setDoc(
      doc(firestore, 'teacherPublicProfiles', 'unpublished-teacher'),
      publicTeacherProfile(),
    )
    await setDoc(
      doc(firestore, 'teacherPublicProfiles', 'unverified-public-teacher'),
      publicTeacherProfile(),
    )
    await setDoc(
      doc(firestore, 'teacherPublicProfiles', 'archived-public-teacher'),
      publicTeacherProfile(),
    )
    await setDoc(
      doc(firestore, 'teacherPublicProfiles', 'extra-field-teacher'),
      publicTeacherProfile({ phoneNumber: 'private-test-number' }),
    )
  })

  const firestore = testEnv.unauthenticatedContext().firestore()
  for (const teacherId of [
    'unpublished-teacher',
    'unverified-public-teacher',
    'archived-public-teacher',
    'extra-field-teacher',
  ]) {
    await assertFails(getDoc(doc(firestore, 'teacherPublicProfiles', teacherId)))
  }
})

test('public profile fields and document IDs must match the canonical record', async () => {
  const projections = [
    {
      teacherId: 'name-mismatch',
      profile: publicTeacherProfile({ name: 'Different Test Name' }),
    },
    {
      teacherId: 'department-mismatch',
      profile: publicTeacherProfile({ department: 'Different Department' }),
    },
    {
      teacherId: 'subject-mismatch',
      profile: publicTeacherProfile({ subject: 'Different Subject' }),
    },
    {
      teacherId: 'biography-mismatch',
      profile: publicTeacherProfile({ biography: 'Different biography' }),
    },
    {
      teacherId: 'record-id-mismatch',
      recordTeacherId: 'different-record-id',
      profile: publicTeacherProfile(),
    },
  ]

  for (const projection of projections) {
    await seedTeacher(projection.teacherId, {
      teacherId: projection.recordTeacherId || projection.teacherId,
      publicationStatus: 'published',
    })
    await seedTrustedData((firestore) =>
      setDoc(
        doc(firestore, 'teacherPublicProfiles', projection.teacherId),
        projection.profile,
      ),
    )
  }

  const firestore = testEnv.unauthenticatedContext().firestore()
  for (const projection of projections) {
    await assertFails(
      getDoc(doc(firestore, 'teacherPublicProfiles', projection.teacherId)),
    )
  }
})

test('client-side approval, publication, unpublication, and archival remain denied', async () => {
  await seedUser('workflow-admin', {
    schoolId: 'gss-damaturu',
    permissions: [
      'teacher.submissions.review',
      'teacher.submissions.approve',
      'teacher.profiles.publish',
      'teacher.profiles.unpublish',
      'teacher.records.archive',
    ],
  })
  await seedTeacher('workflow-teacher')
  await seedTrustedData((firestore) =>
    setDoc(doc(firestore, 'teacherSubmissions', 'workflow-submission'), {
      teacherId: 'workflow-teacher',
      ownerUid: 'teacher-user',
      schoolId: 'gss-damaturu',
      status: 'submitted',
    }),
  )

  const firestore = testEnv.authenticatedContext('workflow-admin').firestore()
  await assertFails(
    updateDoc(doc(firestore, 'teacherSubmissions', 'workflow-submission'), {
      status: 'approved',
    }),
  )
  await assertFails(
    setDoc(
      doc(firestore, 'teacherPublicProfiles', 'workflow-teacher'),
      publicTeacherProfile(),
    ),
  )
  await assertFails(
    updateDoc(doc(firestore, 'teacherRecords', 'workflow-teacher'), {
      publicationStatus: 'published',
    }),
  )
  await assertFails(
    updateDoc(doc(firestore, 'teacherRecords', 'workflow-teacher'), {
      archiveStatus: 'archived',
    }),
  )
})

test('teacher document metadata remains inaccessible to anonymous and privileged users', async () => {
  await seedUser('document-reader', {
    schoolId: 'gss-damaturu',
    permissions: ['teacher.records.private.read', 'teacher.audit.read'],
  })

  const anonymous = testEnv.unauthenticatedContext().firestore()
  const authenticated = testEnv.authenticatedContext('document-reader').firestore()
  await assertFails(getDoc(doc(anonymous, 'teacherDocuments', 'private-document')))
  await assertFails(setDoc(doc(anonymous, 'teacherDocuments', 'new-document'), {}))
  await assertFails(getDoc(doc(authenticated, 'teacherDocuments', 'private-document')))
  await assertFails(setDoc(doc(authenticated, 'teacherDocuments', 'new-document'), {}))
})
