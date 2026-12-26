
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  canUser,
  canUserAny,
  canUserAll,
  canUserInSchool,
} from '../src/features/auth/permissionResolver.ts'

const makeProfile = (overrides = {}) => ({
  id: 'user-1',
  authUid: 'user-1',
  displayName: 'Test User',
  email: 'test@example.test',
  role: 'teacher',
  permissions: [],
  schoolId: 'gss-damaturu',
  status: 'active',
  ...overrides,
})

test('allows existing role-based permissions', () => {
  const profile = makeProfile()

  assert.equal(canUser(profile, 'school.dashboard.read'), true)
  assert.equal(canUser(profile, 'teacher.profile.manage_own'), true)
})

test('does not grant teacher workflow permissions through a role', () => {
  const profile = makeProfile()

  assert.equal(canUser(profile, 'teacher.records.private.read'), false)
})

test('allows explicitly granted teacher workflow permissions', () => {
  const profile = makeProfile({
    permissions: ['teacher.records.private.read'],
  })

  assert.equal(canUser(profile, 'teacher.records.private.read'), true)
})

test('does not allow role permissions to be granted through direct profile permissions', () => {
  const profile = makeProfile({
    permissions: ['school.dashboard.read'],
  })

  assert.equal(canUser(profile, 'school.dashboard.read'), true)
})

test('checks whether any requested permission is granted', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserAny(profile, [
      'teacher.records.manage',
      'teacher.submissions.review',
    ]),
    true,
  )
})

test('requires every requested permission for an all-permissions check', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserAll(profile, [
      'teacher.submissions.review',
      'teacher.records.manage',
    ]),
    false,
  )
})

test('allows permission checks within the assigned school', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserInSchool(profile, 'teacher.submissions.review', 'gss-damaturu'),
    true,
  )
})

test('rejects permission checks for a different school', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserInSchool(profile, 'teacher.submissions.review', 'other-school'),
    false,
  )
})

test('rejects school-scoped checks when schoolId is missing or invalid', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserInSchool(profile, 'teacher.submissions.review', ''),
    false,
  )

  assert.equal(
    canUserInSchool(
      makeProfile({ schoolId: undefined }),
      'teacher.submissions.review',
      'gss-damaturu',
    ),
    false,
  )
})

test('returns false for empty any-permission and true for empty all-permission lists', () => {
  const profile = makeProfile()

  assert.equal(canUserAny(profile, []), false)
  assert.equal(canUserAll(profile, []), true)
})


test('denies all permissions to inactive accounts', () => {
  for (const status of ['inactive', 'pending', 'suspended', 'archived']) {
    const profile = makeProfile({
      status,
      permissions: ['teacher.submissions.review'],
    })

    assert.equal(canUser(profile, 'school.dashboard.read'), false)
    assert.equal(canUser(profile, 'teacher.submissions.review'), false)
    assert.equal(
      canUserInSchool(profile, 'teacher.submissions.review', 'gss-damaturu'),
      false,
    )
  }
})

test('rejects whitespace-only school IDs', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
  })

  assert.equal(
    canUserInSchool(profile, 'teacher.submissions.review', '   '),
    false,
  )
})

test('does not treat differently formatted school IDs as identical', () => {
  const profile = makeProfile({
    permissions: ['teacher.submissions.review'],
    schoolId: 'gss-damaturu',
  })

  assert.equal(
    canUserInSchool(profile, 'teacher.submissions.review', ' gss-damaturu '),
    false,
  )
})
