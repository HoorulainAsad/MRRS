import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  CalendarCheck2,
  CalendarDays,
  ClipboardCheck,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  MapPin,
  Settings,
  ShieldCheck,
  UserCheck,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { can } from '../services/authorization';

export const ROLES = {
  PLATFORM_ADMIN: 'Platform Super Admin',
  COMPANY_ADMIN: 'Company Admin',
  HOD: 'HOD',
  MANAGER: 'Manager',
  TEAM_LEAD: 'Team Lead',
  EMPLOYEE: 'Employee',
  STUDENT: 'Student',
};

const ALL_ROLES = Object.values(ROLES);
const COMPANY_ROLES = [
  ROLES.COMPANY_ADMIN,
  ROLES.HOD,
  ROLES.MANAGER,
  ROLES.TEAM_LEAD,
  ROLES.EMPLOYEE,
  ROLES.STUDENT,
];
const COMPANY_APPROVER_ROLES = [
  ROLES.COMPANY_ADMIN,
  ROLES.HOD,
  ROLES.MANAGER,
  ROLES.TEAM_LEAD,
];
const COMPANY_ADMIN_ONLY = [ROLES.COMPANY_ADMIN];
const SUPER_ADMIN_ONLY = [ROLES.PLATFORM_ADMIN];

function sessionTarget(session) {
  return {
    companyId: session.companyId,
    departmentId: session.membership?.departmentId,
    teamId: session.membership?.teamId,
    ownerId: session.userId,
  };
}

export const APP_ROUTES = [
  {
    path: '/app/dashboard',
    label: 'Dashboard',
    description: 'Platform or workspace overview',
    icon: LayoutDashboard,
    section: 'Overview',
    roles: ALL_ROLES,
    action: 'view',
  },
  /* ── Super Admin Modules ── */
  {
    path: '/app/organizations',
    label: 'Company Management',
    description: 'Register, verify, and manage tenant organizations',
    icon: Building2,
    section: 'Administration',
    roles: SUPER_ADMIN_ONLY,
    action: 'view',
    target: () => ({}),
  },
  {
    path: '/app/local-admins',
    label: 'Local Admin Management',
    description: 'Invite, assign, and manage company administrators',
    icon: UserCheck,
    section: 'Administration',
    roles: SUPER_ADMIN_ONLY,
    action: 'manage_users',
    target: () => ({}),
  },
  {
    path: '/app/space-inventory',
    label: 'Space Inventory',
    description: 'Central platform catalog of spaces and facilities',
    icon: Boxes,
    section: 'Administration',
    roles: SUPER_ADMIN_ONLY,
    action: 'view',
    target: () => ({}),
  },
  {
    path: '/app/space-allocation',
    label: 'Space Allocation',
    description: 'Allocate central spaces to active companies',
    icon: KeyRound,
    section: 'Administration',
    roles: SUPER_ADMIN_ONLY,
    action: 'assign',
    target: () => ({}),
  },
  /* ── Company Workspace Modules ── */
  {
    path: '/app/resources',
    label: 'Resources',
    description: 'Rooms, desks, and shared equipment',
    icon: Building2,
    section: 'Workspace',
    roles: COMPANY_ROLES,
    action: 'view',
  },
  {
    path: '/app/availability',
    label: 'Availability',
    description: 'Explore resource schedules and capacity',
    icon: CalendarDays,
    section: 'Workspace',
    roles: COMPANY_ROLES,
    action: 'view',
  },
  {
    path: '/app/reservations',
    label: 'Reservations',
    description: 'Reservation requests and confirmations',
    icon: CalendarCheck2,
    section: 'Workspace',
    roles: COMPANY_ROLES,
    action: 'view',
  },
  {
    path: '/app/check-in',
    label: 'Check-in',
    description: 'Arrival and resource check-in status',
    icon: MapPin,
    section: 'Workspace',
    roles: COMPANY_ROLES,
    action: 'view',
  },
  {
    path: '/app/approvals',
    label: 'Approvals',
    description: 'Requests awaiting an authorized review',
    icon: ClipboardCheck,
    section: 'Workspace',
    roles: COMPANY_APPROVER_ROLES,
    action: 'approve',
  },
  {
    path: '/app/notifications',
    label: 'Notifications',
    description: 'Workspace updates and reservation notices',
    icon: Bell,
    section: 'Overview',
    roles: COMPANY_ROLES,
    action: 'view',
  },
  /* ── Insights (Shared path, role-scoped view) ── */
  {
    path: '/app/reports',
    label: 'Reports & Analytics',
    description: 'Utilization, inventory, and allocation insights',
    icon: BarChart3,
    section: 'Insights',
    roles: [ROLES.PLATFORM_ADMIN, ...COMPANY_APPROVER_ROLES],
    action: 'view',
  },
  /* ── Super Admin Governance ── */
  {
    path: '/app/activity-logs',
    label: 'Activity Logs',
    description: 'Immutable platform audit trail',
    icon: Activity,
    section: 'Insights',
    roles: SUPER_ADMIN_ONLY,
    action: 'view',
    target: () => ({}),
  },
  {
    path: '/app/platform-settings',
    label: 'Platform Settings',
    description: 'Global SpaceFlow platform configuration',
    icon: Settings,
    section: 'Administration',
    roles: SUPER_ADMIN_ONLY,
    action: 'manage_users',
    target: () => ({}),
  },
  /* ── Company Administration Modules ── */
  {
    path: '/app/users',
    label: 'Users',
    description: 'People, teams, and workspace access',
    icon: UsersRound,
    section: 'Administration',
    roles: [ROLES.COMPANY_ADMIN, ROLES.HOD, ROLES.MANAGER],
    action: 'manage_users',
  },
  {
    path: '/app/roles',
    label: 'Roles & access',
    description: 'Role assignments and permission scopes',
    icon: ShieldCheck,
    section: 'Administration',
    roles: COMPANY_ADMIN_ONLY,
    action: 'manage_users',
  },
  {
    path: '/app/workflows',
    label: 'Workflows',
    description: 'Reservation review and approval policies',
    icon: GitBranch,
    section: 'Administration',
    roles: COMPANY_ADMIN_ONLY,
    action: 'approve',
  },
  {
    path: '/app/profile',
    label: 'Profile',
    description: 'Your account and workspace membership',
    icon: UserRound,
    section: 'Account',
    roles: ALL_ROLES,
    action: 'view',
  },
];

export const NAV_SECTIONS = ['Overview', 'Workspace', 'Administration', 'Insights', 'Account'];

export function getPrimaryRole(session) {
  return session?.roleAssignments?.[0]?.roleName || 'Workspace member';
}

export function getRouteByPath(path) {
  return APP_ROUTES.find((route) => route.path === path);
}

export function canAccessRoute(session, route) {
  if (!session || !route) return false;
  const roleAllowed = session.roleAssignments?.some(({ roleName }) => route.roles.includes(roleName));
  if (!roleAllowed) return false;
  return can(session, route.action, route.target ? route.target(session) : sessionTarget(session));
}

export function getAccessibleRoutes(session) {
  return APP_ROUTES.filter((route) => canAccessRoute(session, route));
}

export const DEFAULT_AUTHENTICATED_PATH = APP_ROUTES[0].path;
