export const schoolPulseRoles = [
  'master_admin',
  'super_admin',
  'ministry_admin',
  'school_administrator',
  'principal',
  'vice_principal_academic',
  'vice_principal_administration',
  'vice_principal_special_duties',
  'senior_master',
  'exam_officer_internal',
  'exam_officer_external',
  'teacher',
  'student',
  'parent',
] as const

export type SchoolPulseRole = typeof schoolPulseRoles[number]

export const roleLabels: Record<SchoolPulseRole, string> = {
  master_admin: 'Master Administrator',
  super_admin: 'Super Admin',
  ministry_admin: 'Ministry Admin',
  school_administrator: 'School Administrator',
  principal: 'Principal',
  vice_principal_academic: 'Vice Principal Academic',
  vice_principal_administration: 'Vice Principal Administration',
  vice_principal_special_duties: 'Vice Principal Special Duties',
  senior_master: 'Senior Master',
  exam_officer_internal: 'Exam Officer Internal',
  exam_officer_external: 'Exam Officer External',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
}

const platformRolePermissions = [
  'platform.manage',
  'platform.audit.read',
  'platform.settings.manage',
  'ministry.dashboard.read',
  'ministry.schools.manage',
  'ministry.users.manage',
  'ministry.reports.read',
  'school.dashboard.read',
  'school.profile.manage',
  'school.users.manage',
  'school.staff.manage',
  'school.students.manage',
  'school.classes.manage',
  'school.attendance.read',
  'school.attendance.manage',
  'school.results.read',
  'school.results.approve',
  'school.announcements.manage',
  'school.resources.approve',
  'school.gallery.manage',
  'school.events.manage',
  'school.settings.manage',
  'academic.curriculum.manage',
  'academic.lesson_notes.manage',
  'exam.internal_results.manage',
  'exam.external_results.manage',
  'exam.reports.manage',
  'teacher.profile.manage_own',
  'teacher.resources.manage_own',
  'teacher.attendance.manage_assigned',
  'teacher.results.submit_assigned',
  'teacher.assignments.manage_assigned',
  'student.profile.read_own',
  'student.resources.read',
  'student.results.read_own',
  'student.attendance.read_own',
  'student.assignments.read',
  'parent.children.read',
  'parent.notifications.read',
  'messages.manage',
  'notifications.read',
] as const

export const teacherWorkflowPermissions = [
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
] as const

export const supportedPermissions = [
  ...platformRolePermissions,
  ...teacherWorkflowPermissions,
] as const

export const permissions = supportedPermissions

export type Permission = typeof supportedPermissions[number]
export type TeacherWorkflowPermission = typeof teacherWorkflowPermissions[number]

const teacherWorkflowPermissionSet = new Set<string>(teacherWorkflowPermissions)

export const roleAssignablePermissions: readonly Permission[] =
  supportedPermissions.filter(
    (permission) => !teacherWorkflowPermissionSet.has(permission),
  )

const ministryAdminPermissions = [
  'ministry.dashboard.read',
  'ministry.schools.manage',
  'ministry.users.manage',
  'ministry.reports.read',
  'platform.audit.read',
] as const satisfies readonly Permission[]

const schoolAdministratorPermissions = [
  'school.dashboard.read',
  'school.profile.manage',
  'school.users.manage',
  'school.staff.manage',
  'school.students.manage',
  'school.classes.manage',
  'school.attendance.read',
  'school.attendance.manage',
  'school.results.read',
  'school.results.approve',
  'school.announcements.manage',
  'school.resources.approve',
  'school.gallery.manage',
  'school.events.manage',
  'school.settings.manage',
  'messages.manage',
  'notifications.read',
] as const satisfies readonly Permission[]

const principalPermissions = [
  'school.dashboard.read',
  'school.profile.manage',
  'school.staff.manage',
  'school.students.manage',
  'school.classes.manage',
  'school.attendance.read',
  'school.results.read',
  'school.results.approve',
  'school.announcements.manage',
  'school.resources.approve',
  'school.gallery.manage',
  'school.events.manage',
  'exam.reports.manage',
  'messages.manage',
  'notifications.read',
] as const satisfies readonly Permission[]

const teacherPermissions = [
  'school.dashboard.read',
  'teacher.profile.manage_own',
  'teacher.resources.manage_own',
  'teacher.attendance.manage_assigned',
  'teacher.results.submit_assigned',
  'teacher.assignments.manage_assigned',
  'student.resources.read',
  'messages.manage',
  'notifications.read',
] as const satisfies readonly Permission[]

export const rolePermissions: Record<SchoolPulseRole, readonly Permission[]> = {
  master_admin: platformRolePermissions,
  super_admin: platformRolePermissions,
  ministry_admin: ministryAdminPermissions,
  school_administrator: schoolAdministratorPermissions,
  principal: principalPermissions,
  vice_principal_academic: [
    'school.dashboard.read',
    'school.staff.manage',
    'school.classes.manage',
    'school.attendance.read',
    'school.results.read',
    'academic.curriculum.manage',
    'academic.lesson_notes.manage',
    'teacher.resources.manage_own',
    'school.resources.approve',
    'messages.manage',
    'notifications.read',
  ],
  vice_principal_administration: [
    'school.dashboard.read',
    'school.profile.manage',
    'school.users.manage',
    'school.staff.manage',
    'school.students.manage',
    'school.attendance.read',
    'school.announcements.manage',
    'school.events.manage',
    'messages.manage',
    'notifications.read',
  ],
  vice_principal_special_duties: [
    'school.dashboard.read',
    'school.gallery.manage',
    'school.events.manage',
    'school.announcements.manage',
    'school.resources.approve',
    'messages.manage',
    'notifications.read',
  ],
  senior_master: [
    'school.dashboard.read',
    'school.attendance.read',
    'school.results.read',
    'academic.curriculum.manage',
    'academic.lesson_notes.manage',
    'teacher.resources.manage_own',
    'messages.manage',
    'notifications.read',
  ],
  exam_officer_internal: [
    'school.dashboard.read',
    'school.results.read',
    'exam.internal_results.manage',
    'exam.reports.manage',
    'messages.manage',
    'notifications.read',
  ],
  exam_officer_external: [
    'school.dashboard.read',
    'school.results.read',
    'exam.external_results.manage',
    'exam.reports.manage',
    'messages.manage',
    'notifications.read',
  ],
  teacher: teacherPermissions,
  student: [
    'student.profile.read_own',
    'student.resources.read',
    'student.results.read_own',
    'student.attendance.read_own',
    'student.assignments.read',
    'messages.manage',
    'notifications.read',
  ],
  parent: [
    'parent.children.read',
    'parent.notifications.read',
    'messages.manage',
    'notifications.read',
  ],
}

export const isSchoolPulseRole = (value: string): value is SchoolPulseRole =>
  schoolPulseRoles.includes(value as SchoolPulseRole)

export const getRolePermissions = (role: SchoolPulseRole) => rolePermissions[role]

export const hasPermission = (role: SchoolPulseRole, permission: Permission) =>
  getRolePermissions(role).includes(permission)

export const hasAnyPermission = (role: SchoolPulseRole, requiredPermissions: readonly Permission[]) =>
  requiredPermissions.some((permission) => hasPermission(role, permission))

export const hasAllPermissions = (role: SchoolPulseRole, requiredPermissions: readonly Permission[]) =>
  requiredPermissions.every((permission) => hasPermission(role, permission))

export const ministryScopedRoles = [
  'master_admin',
  'super_admin',
  'ministry_admin',
] as const satisfies readonly SchoolPulseRole[]

export const schoolLeadershipRoles = [
  'school_administrator',
  'principal',
  'vice_principal_academic',
  'vice_principal_administration',
  'vice_principal_special_duties',
  'senior_master',
  'exam_officer_internal',
  'exam_officer_external',
] as const satisfies readonly SchoolPulseRole[]

export const schoolScopedRoles = [
  ...schoolLeadershipRoles,
  'teacher',
  'student',
  'parent',
] as const satisfies readonly SchoolPulseRole[]

export const isMinistryScopedRole = (role: SchoolPulseRole) =>
  (ministryScopedRoles as readonly SchoolPulseRole[]).includes(role)

export const isSchoolLeadershipRole = (role: SchoolPulseRole) =>
  (schoolLeadershipRoles as readonly SchoolPulseRole[]).includes(role)

export const isSchoolScopedRole = (role: SchoolPulseRole) =>
  (schoolScopedRoles as readonly SchoolPulseRole[]).includes(role)
