import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'

import {
  getRolePermissions,
  hasAllPermissions,
  hasPermission,
  isSchoolPulseRole,
  permissions,
  roleAssignablePermissions,
  roleLabels,
  rolePermissions,
  schoolPulseRoles,
  supportedPermissions,
  teacherWorkflowPermissions,
} from '../src/features/auth/permissions.ts'
import { userStatuses } from '../src/features/auth/authTypes.ts'
import { parseRoleDefinition } from '../src/features/auth/roleDefinitionParser.ts'
import { parseUserProfile } from '../src/features/auth/userProfileParser.ts'

const expectedTeacherWorkflowPermissions = [
  'teacher.records.private.read',
  'teacher.records.manage',
  'teacher.identity.verify',
  'teacher.drafts.own.manage',
  'teacher.submissions.own.create',
  'teacher.submissions.review',
  'teacher.submissions.approve',
  'teacher.profiles.publish',
  'teacher.profiles.unpublish',
  'teacher.records.archive',
  'teacher.audit.read',
  'school.access.assignments.manage',
]

const existingRolePermissionFingerprints = {
  master_admin: 'ad2ec2a83d67875ffbbc235f9ba42858df2706e26fc1e318fe9dff399ae8f849',
  super_admin: 'ad2ec2a83d67875ffbbc235f9ba42858df2706e26fc1e318fe9dff399ae8f849',
  ministry_admin: '47c5313b6167f7b397007ee6866e426e08a73582e780ce52ceb6f9043607b0d1',
  school_administrator: 'b1e23e5a1cec0d610bd422b143ccba3df7ebcca023249ab1b4c57b38da1b21e6',
  principal: 'e00867caecc75565daed6a63470af80ef23a04da7009c0c66d9617eb44ff07dd',
  vice_principal_academic: 'd89ea57f685b7883a79152ab83a9fba1e354bd3a7412af1ace0427199b8f43c0',
  vice_principal_administration: '0c6facd35d96c0be85fdf46bc5c324705c5494ae69fae97bfb6e52f1e641d112',
  vice_principal_special_duties: '23e8f10a8d1df7b09a3d687e8ea6fbcf71f8759165ada0646b3fadbb7448066a',
  senior_master: 'e8ddff80753a9292b583bc129556ab288a7f4a477cd8cb326efb6c52946baf09',
  exam_officer_internal: 'db9fa28fb35deb379848ff079229feff393141600ff4e661ba16ba14f5d4f5f2',
  exam_officer_external: '465100a93e10e70b7d717cfea4285fb04058fbfe2305ec3ecaf0f197dbc9d863',
  teacher: 'ca93910146173b2c13919e9d3ba99fd24c11c71aca869708c5e87bf7449350e7',
  student: 'b3ca6ab79b4b0b5cdc9dd7a5d07df99c1756a449f9a48ea67fa9d1448476b099',
  parent: '8bd7c3880cc241022882fd1987a1c43c0649f22384b1666eda0c46b2f8027de2',
}

const permissionFingerprint = (role) =>
  createHash('sha256')
    .update([...rolePermissions[role]].sort().join('\n'))
    .digest('hex')

const firebaseUid = 'firebase-user-1'
const validProfileData = (overrides = {}) => ({
  authUid: firebaseUid,
  displayName: 'Test User',
  email: 'test@example.test',
  role: 'teacher',
  status: 'active',
  ...overrides,
})

test('recognizes all teacher workflow permissions in the supported catalogue', () => {
  assert.deepEqual(teacherWorkflowPermissions, expectedTeacherWorkflowPermissions)
  assert.equal(permissions, supportedPermissions)

  for (const permission of expectedTeacherWorkflowPermissions) {
    assert.ok(supportedPermissions.includes(permission))
  }
})

test('parses a profile only when authUid matches the Firebase UID', () => {
  const profile = parseUserProfile(firebaseUid, validProfileData())

  assert.equal(profile.id, firebaseUid)
  assert.equal(profile.authUid, firebaseUid)
  assert.equal(profile.displayName, 'Test User')
  assert.equal(profile.email, 'test@example.test')
  assert.equal(profile.role, 'teacher')
})

test('rejects mismatched, missing, empty, and invalid authUid values', () => {
  assert.throws(
    () => parseUserProfile(firebaseUid, validProfileData({ authUid: 'different-user' })),
    /does not match/,
  )

  for (const authUid of [undefined, '', '   ', 42]) {
    assert.throws(
      () => parseUserProfile(firebaseUid, validProfileData({ authUid })),
      /authUid/,
    )
  }
})

test('rejects missing, empty, or whitespace-only display name and email', () => {
  assert.throws(
    () => parseUserProfile(firebaseUid, validProfileData({ displayName: undefined })),
    /displayName/,
  )
  assert.throws(
    () => parseUserProfile(firebaseUid, validProfileData({ email: undefined })),
    /email/,
  )

  for (const emptyValue of ['', '   ']) {
    assert.throws(
      () => parseUserProfile(firebaseUid, validProfileData({ displayName: emptyValue })),
      /displayName/,
    )
    assert.throws(
      () => parseUserProfile(firebaseUid, validProfileData({ email: emptyValue })),
      /email/,
    )
  }
})

test('preserves valid display name and email values without trimming them', () => {
  const displayName = '  Test User  '
  const email = ' test@example.test '
  const profile = parseUserProfile(
    firebaseUid,
    validProfileData({ displayName, email }),
  )

  assert.equal(profile.displayName, displayName)
  assert.equal(profile.email, email)
})

test('rejects unknown roles and validates supported account statuses', () => {
  assert.throws(
    () => parseUserProfile(firebaseUid, validProfileData({ role: 'unknown_role' })),
    /role/,
  )

  for (const status of userStatuses) {
    assert.equal(parseUserProfile(firebaseUid, validProfileData({ status })).status, status)
  }

  assert.equal(
    parseUserProfile(firebaseUid, validProfileData({ status: 'inactive' })).status,
    'inactive',
  )
  assert.throws(
    () => parseUserProfile(firebaseUid, validProfileData({ status: 'unknown_status' })),
    /account status/,
  )
})

test('defaults an absent direct-permission field to an empty list', () => {
  const profile = parseUserProfile(firebaseUid, validProfileData())
  assert.deepEqual(profile.permissions, [])
})

test('accepts all supported teacher-workflow permissions as direct grants', () => {
  const profile = parseUserProfile(
    firebaseUid,
    validProfileData({ permissions: [...teacherWorkflowPermissions] }),
  )

  assert.deepEqual(profile.permissions, teacherWorkflowPermissions)
})

test('rejects unknown and role-assignable direct permissions', () => {
  for (const permission of [
    'unknown.permission',
    'platform.manage',
    'teacher.profile.manage_own',
  ]) {
    assert.throws(
      () =>
        parseUserProfile(
          firebaseUid,
          validProfileData({ permissions: [permission] }),
        ),
      /invalid direct permission/,
    )
  }
})

test('rejects malformed direct-permission values without partial grants', () => {
  for (const permissions of [null, 'teacher.submissions.review', 12, [{}]]) {
    assert.throws(
      () => parseUserProfile(firebaseUid, validProfileData({ permissions })),
      /permissions|direct permission/,
    )
  }

  assert.throws(
    () =>
      parseUserProfile(
        firebaseUid,
        validProfileData({
          permissions: [teacherWorkflowPermissions[0], 'unknown.permission'],
        }),
      ),
    /invalid direct permission/,
  )
})

test('accepts a valid schoolId and allows it to be absent', () => {
  const profileWithSchool = parseUserProfile(
    firebaseUid,
    validProfileData({ schoolId: 'gss-damaturu' }),
  )
  const profileWithoutSchool = parseUserProfile(firebaseUid, validProfileData())

  assert.equal(profileWithSchool.schoolId, 'gss-damaturu')
  assert.equal(profileWithoutSchool.schoolId, undefined)
})

test('rejects supplied invalid schoolId values', () => {
  for (const schoolId of ['', '   ', 42, null, undefined]) {
    assert.throws(
      () => parseUserProfile(firebaseUid, validProfileData({ schoolId })),
      /schoolId/,
    )
  }
})

test('built-in role parsing excludes teacher workflow permissions', () => {
  const ordinaryPermissions = [
    'school.dashboard.read',
    'teacher.profile.manage_own',
  ]
  const roleDefinition = parseRoleDefinition('school_administrator', {
    title: 'School Administrator',
    scope: 'school',
    permissions: [...teacherWorkflowPermissions, ...ordinaryPermissions],
  })

  assert.ok(roleDefinition)
  assert.equal(roleDefinition.isBuiltIn, true)
  assert.deepEqual(roleDefinition.permissions, ordinaryPermissions)
  assert.equal(
    roleDefinition.permissions.some((permission) =>
      teacherWorkflowPermissions.includes(permission),
    ),
    false,
  )
})

test('custom role parsing excludes teacher workflow permissions', () => {
  const ordinaryPermissions = [
    'school.dashboard.read',
    'teacher.profile.manage_own',
  ]
  const roleDefinition = parseRoleDefinition('custom_teacher_reviewer', {
    title: 'Custom Teacher Reviewer',
    scope: 'school',
    permissions: [...teacherWorkflowPermissions, ...ordinaryPermissions],
  })

  assert.ok(roleDefinition)
  assert.equal(roleDefinition.isBuiltIn, false)
  assert.deepEqual(roleDefinition.permissions, ordinaryPermissions)
  assert.equal(
    roleDefinition.permissions.some((permission) =>
      teacherWorkflowPermissions.includes(permission),
    ),
    false,
  )
})

test('role parsing retains valid permissions and drops invalid identifiers', () => {
  const roleDefinition = parseRoleDefinition('custom_teacher_reviewer', {
    title: 'Custom Teacher Reviewer',
    scope: 'school',
    permissions: [
      'school.dashboard.read',
      'teacher.profile.manage_own',
      'unknown.permission',
    ],
  })

  assert.ok(roleDefinition)
  assert.deepEqual(roleDefinition.permissions, [
    'school.dashboard.read',
    'teacher.profile.manage_own',
  ])
})

test('role-assignable permission catalogue excludes teacher workflow permissions', () => {
  const roleAssignablePermissionSet = new Set(roleAssignablePermissions)

  for (const permission of teacherWorkflowPermissions) {
    assert.ok(supportedPermissions.includes(permission))
    assert.equal(roleAssignablePermissionSet.has(permission), false)
  }

  assert.ok(roleAssignablePermissions.includes('teacher.profile.manage_own'))
  assert.deepEqual(
    roleAssignablePermissions,
    supportedPermissions.filter(
      (permission) => !teacherWorkflowPermissions.includes(permission),
    ),
  )
})

test('preserves the effective permission set of every built-in role', () => {
  assert.deepEqual(Object.keys(rolePermissions), schoolPulseRoles)

  for (const role of schoolPulseRoles) {
    assert.equal(permissionFingerprint(role), existingRolePermissionFingerprints[role])
  }
})

test('does not grant teacher workflow permissions to any built-in role', () => {
  for (const role of schoolPulseRoles) {
    for (const permission of teacherWorkflowPermissions) {
      assert.equal(rolePermissions[role].includes(permission), false)
    }
  }
})

test('keeps existing permission checks and role metadata working', () => {
  assert.equal(isSchoolPulseRole('teacher'), true)
  assert.equal(isSchoolPulseRole('unknown'), false)
  assert.equal(roleLabels.teacher, 'Teacher')
  assert.equal(getRolePermissions('teacher'), rolePermissions.teacher)
  assert.equal(hasPermission('teacher', 'teacher.profile.manage_own'), true)
  assert.equal(hasPermission('teacher', 'teacher.records.private.read'), false)
  assert.equal(
    hasAllPermissions('teacher', [
      'teacher.profile.manage_own',
      'teacher.resources.manage_own',
    ]),
    true,
  )
})
