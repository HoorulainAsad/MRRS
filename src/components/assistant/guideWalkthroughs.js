import { getAccessibleRoutes } from '../../routes/registry';

export const SECTION_KNOWLEDGE = [
  {
    id: 'dashboard',
    path: '/app/dashboard',
    title: 'Dashboard',
    keywords: ['dashboard', 'home', 'overview', 'summary', 'start', 'main'],
    plainSummary:
      'Your Dashboard is your home base. It gives you a quick snapshot of your upcoming bookings, available spaces, and anything waiting for your attention.',
    tourSteps: [
      {
        id: 'dash-nav',
        targetId: 'nav-/app/dashboard',
        route: '/app/dashboard',
        title: 'Dashboard navigation',
        explanation: 'This Dashboard tab returns you to your workspace overview from anywhere in the app.',
      },
      {
        id: 'dash-overview',
        targetId: 'dashboard-overview',
        route: '/app/dashboard',
        title: 'Your workspace overview',
        explanation: 'Start here for the key actions and current activity in your workspace. Choose New reservation to begin a booking.',
      },
      {
        id: 'dash-summary',
        targetId: 'dashboard-summary',
        route: '/app/dashboard',
        title: 'Workspace snapshot',
        explanation: 'These summary cards show the current reservation and space metrics available to your role.',
      },
      {
        id: 'dash-main',
        targetId: 'dashboard-main',
        route: '/app/dashboard',
        title: 'Find or manage spaces',
        explanation: 'Workspace members can use the weekly calendar and Quick Book panel to find a suitable room, date, and duration. Platform admins see organization and inventory allocation summaries here.',
      },
      {
        id: 'dash-activity',
        targetId: 'dashboard-activity',
        route: '/app/dashboard',
        title: 'Follow workspace activity',
        explanation: 'Members can review today’s bookings and popular spaces; platform admins can review recent organizations, allocations, and activity.',
      },
    ],
  },
  {
    id: 'reservations',
    path: '/app/reservations',
    title: 'Reservations',
    keywords: ['reservation', 'reservations', 'book', 'booking', 'bookings', 'reserve', 'meeting room', 'desk', 'cancel'],
    plainSummary:
      'Reservations is where you book rooms, desks, or shared equipment—and where you can check, update, or cancel your existing bookings.',
    tourSteps: [
      {
        id: 'res-nav',
        targetId: 'nav-/app/reservations',
        route: '/app/reservations',
        title: 'My bookings',
        explanation: 'Use Reservations in the workspace navigation to see your existing bookings and manage requests.',
      },
      {
        id: 'res-create',
        targetId: 'reservation-create-button',
        route: '/app/reservations',
        title: 'Start a room reservation',
        explanation: 'Select this button to open the booking form. Choose a room, date, time, and optional purpose, then review before confirming. The guide will not submit a booking.',
      },
      {
        id: 'res-filters',
        targetId: 'reservation-filters',
        route: '/app/reservations',
        title: 'Find a booking',
        explanation: 'Search by room or requester, or filter by status to find pending, confirmed, checked-in, cancelled, or rejected reservations.',
      },
      {
        id: 'res-list',
        targetId: 'reservation-list',
        route: '/app/reservations',
        title: 'Review booking status and actions',
        explanation: 'Each row shows the room, requester, date, time, and approval status. Depending on your role and the booking status, you can approve, reject, or cancel here.',
      },
    ],
  },
  {
    id: 'availability',
    path: '/app/availability',
    title: 'Availability',
    keywords: ['availability', 'available', 'free', 'open', 'schedule', 'calendar', 'slot', 'time'],
    plainSummary:
      'Availability shows you which rooms and desks are free right now or on a specific date, so you can pick an open time slot without guessing.',
    tourSteps: [
      {
        id: 'avail-overview',
        targetId: 'availability-overview',
        route: '/app/availability',
        title: 'Start from availability',
        explanation: 'Use this calendar to find a free room or desk before booking. New Reservation opens the form directly.',
      },
      {
        id: 'avail-controls',
        targetId: 'availability-controls',
        route: '/app/availability',
        title: 'Choose a date and view',
        explanation: 'Move between dates, jump to Today, filter to a room, and switch between day, week, and month views.',
      },
      {
        id: 'avail-calendar',
        targetId: 'availability-calendar',
        route: '/app/availability',
        title: 'Select an open time slot',
        explanation: 'Click an open slot in the calendar to prefill the reservation form with that room and time. Review the request and confirm it there.',
      },
    ],
  },
  {
    id: 'resources',
    path: '/app/resources',
    title: 'Resources',
    keywords: ['resource', 'resources', 'room', 'rooms', 'desks', 'equipment', 'projector', 'catalog', 'amenities'],
    plainSummary:
      'Resources is the full catalog of meeting rooms, desks, and shared equipment in your workspace, including how many people fit and what gear is included.',
    tourSteps: [
      {
        id: 'rsrc-overview',
        targetId: 'resources-overview',
        route: '/app/resources',
        title: 'Browse your workspace catalog',
        explanation: 'This page lists the rooms and other spaces available in your organization. Admins can add a room from this page.',
      },
      {
        id: 'rsrc-filters',
        targetId: 'resources-filters',
        route: '/app/resources',
        title: 'Narrow the catalog',
        explanation: 'Search by room name and filter by resource type to find a space that fits your needs.',
      },
      {
        id: 'rsrc-grid',
        targetId: 'resources-grid',
        route: '/app/resources',
        title: 'Compare spaces',
        explanation: 'Room cards show availability, location, capacity, and facilities. Use those details to decide what to book.',
      },
    ],
  },
  {
    id: 'check-in',
    path: '/app/check-in',
    title: 'Check-in',
    keywords: ['check-in', 'checkin', 'check in', 'arrive', 'arrival', 'confirm arrival'],
    plainSummary:
      'Check-in lets you confirm that you have arrived for your booking so the room or desk stays reserved for you.',
    tourSteps: [
      {
        id: 'checkin-overview',
        targetId: 'checkin-overview',
        route: '/app/check-in',
        title: 'Check-in for today',
        explanation: 'This page shows bookings scheduled for the selected day. Check the date before confirming your arrival.',
      },
      {
        id: 'checkin-bookings',
        targetId: 'checkin-bookings',
        route: '/app/check-in',
        title: 'Confirm your arrival',
        explanation: 'Review the room, time, and reservation status. For your own confirmed booking, choose Confirm Arrival; Show Badge displays its digital pass. The guide will not check in for you.',
      },
    ],
  },
  {
    id: 'approvals',
    path: '/app/approvals',
    title: 'Approvals',
    keywords: ['approval', 'approvals', 'approve', 'reject', 'pending', 'request', 'requests', 'review'],
    plainSummary:
      'Approvals is where team leads and managers review booking requests that need a sign-off before they are confirmed.',
    tourSteps: [
      {
        id: 'app-metrics',
        targetId: 'approval-metrics',
        route: '/app/approvals',
        title: 'See the approval workload',
        explanation: 'The metrics separate requests assigned to you, all requests awaiting a decision, and completed decisions.',
      },
      {
        id: 'app-filters',
        targetId: 'approval-filters',
        route: '/app/approvals',
        title: 'Filter the queue',
        explanation: 'Switch between requests assigned to you, all pending requests, and decision history. Search by requester or space.',
      },
      {
        id: 'app-requests',
        targetId: 'approval-requests',
        route: '/app/approvals',
        title: 'Review a request',
        explanation: 'Each request includes its room, requester, time, and current workflow stage. Authorized reviewers can approve or reject it here.',
      },
    ],
  },
  {
    id: 'notifications',
    path: '/app/notifications',
    title: 'Notifications',
    keywords: ['notification', 'notifications', 'alert', 'alerts', 'reminder', 'updates', 'message'],
    plainSummary:
      'Notifications keeps all your booking confirmations, reminders, and approval updates in one tidy place.',
    tourSteps: [
      {
        id: 'notif-shortcut',
        targetId: 'topbar-notifications',
        route: '/app/notifications',
        title: 'Quick notification access',
        explanation: 'This bell opens recent booking updates from any dashboard page. Choose View all notifications in its menu to open the full notification center.',
      },
      {
        id: 'notif-overview',
        targetId: 'notifications-overview',
        route: '/app/notifications',
        title: 'Your notification center',
        explanation: 'Review recent booking confirmations, approval escalations, and workspace updates here.',
      },
      {
        id: 'notif-filters',
        targetId: 'notifications-filters',
        route: '/app/notifications',
        title: 'Filter the updates',
        explanation: 'Switch between all updates, unread items, in-app alerts, and email notifications. If you have unread items, you can mark them all as read.',
      },
      {
        id: 'notif-list',
        targetId: 'notifications-list',
        route: '/app/notifications',
        title: 'Read or clear an alert',
        explanation: 'Select an unread notification or use Mark read to clear it. This changes its read status, not the related reservation.',
      },
    ],
  },
  {
    id: 'reports',
    path: '/app/reports',
    title: 'Reports & Analytics',
    keywords: ['report', 'reports', 'analytics', 'usage', 'utilization', 'stats', 'chart', 'insights'],
    plainSummary:
      'Reports & Analytics turns workspace activity into easy-to-read charts so you can see which rooms are busiest and how spaces are being used.',
    tourSteps: [
      {
        id: 'rep-overview',
        targetId: 'reports-overview',
        route: '/app/reports',
        title: 'Workspace reporting',
        explanation: 'Reports summarizes space utilization, reservation activity, approval turnaround, and priority overrides for your organization.',
      },
      {
        id: 'rep-metrics',
        targetId: 'reports-metrics',
        route: '/app/reports',
        title: 'Read the key metrics',
        explanation: 'These cards show current aggregate totals and utilization. A dash means the demo has no data for that metric yet.',
      },
      {
        id: 'rep-tabs',
        targetId: 'reports-tabs',
        route: '/app/reports',
        title: 'Explore report types',
        explanation: 'Choose Space Utilization, Override Audit History, or Consumable Stock Depletion to switch the report below.',
      },
      {
        id: 'rep-details',
        targetId: 'reports-details',
        route: '/app/reports',
        title: 'Review or export details',
        explanation: 'Review the selected report’s rows and use Export CSV Report in the page header when you need a downloadable summary.',
      },
    ],
  },
  {
    id: 'audit-logs',
    path: '/app/activity-logs',
    title: 'Audit Logs',
    keywords: ['audit', 'audit log', 'audit logs', 'activity log', 'activity logs', 'history', 'track', 'trail', 'record'],
    plainSummary:
      'Audit Logs are like a security notebook for SpaceFlow. They keep a clear, unchangeable record of who did what and when—such as adding an organization, changing user access, or assigning spaces.',
    tourSteps: [
      {
        id: 'audit-overview',
        targetId: 'audit-header',
        route: '/app/activity-logs',
        title: 'Platform audit history',
        explanation: 'Audit Logs record platform changes so administrators can trace who performed an action and when.',
      },
      {
        id: 'audit-search',
        targetId: 'audit-search',
        route: '/app/activity-logs',
        title: 'Search the record',
        explanation: 'Type a person’s name, an action, or an organization to find a specific event right away.',
      },
      {
        id: 'audit-filter',
        targetId: 'audit-filter',
        route: '/app/activity-logs',
        title: 'Filter by type',
        explanation: 'Narrow the list down to just organizations, users, or space assignments.',
      },
      {
        id: 'audit-table',
        targetId: 'audit-table',
        route: '/app/activity-logs',
        title: 'Clear activity timeline',
        explanation: 'Each row shows the exact time, who made the change, what they did, and which item was affected.',
      },
    ],
  },
  {
    id: 'organizations',
    path: '/app/organizations',
    title: 'Organizations',
    keywords: ['organization', 'organizations', 'company', 'companies', 'tenant'],
    plainSummary:
      'Organizations lets platform admins add, verify, and manage the companies using SpaceFlow.',
    tourSteps: [
      {
        id: 'org-overview',
        targetId: 'organizations-overview',
        route: '/app/organizations',
        title: 'Manage platform organizations',
        explanation: 'Register a company or use this directory to review registered organizations and their status.',
      },
      {
        id: 'org-filters',
        targetId: 'organizations-filters',
        route: '/app/organizations',
        title: 'Find an organization',
        explanation: 'Search by company name or email, filter by active or suspended status, and sort the directory.',
      },
      {
        id: 'org-list',
        targetId: 'organizations-list',
        route: '/app/organizations',
        title: 'Review company records',
        explanation: 'The directory shows each company’s admins, allocated spaces, and status. Row actions let authorized platform admins view, edit, suspend, or activate a company.',
      },
    ],
  },
  {
    id: 'local-admins',
    path: '/app/local-admins',
    title: 'Local Admins',
    keywords: ['local admin', 'local admins', 'company admin', 'admins'],
    plainSummary:
      'Local Admins is where you invite and manage the people responsible for running each company’s workspace.',
    tourSteps: [
      {
        id: 'la-overview',
        targetId: 'local-admins-overview',
        route: '/app/local-admins',
        title: 'Manage local administrators',
        explanation: 'Invite a local admin to give an organization a workspace manager. Existing admins can be edited, reassigned, or activated/deactivated.',
      },
      {
        id: 'la-filters',
        targetId: 'local-admins-filters',
        route: '/app/local-admins',
        title: 'Filter administrators',
        explanation: 'Search by admin name or email, or filter the directory by assigned company.',
      },
      {
        id: 'la-list',
        targetId: 'local-admins-list',
        route: '/app/local-admins',
        title: 'Review admin assignments',
        explanation: 'The directory shows each administrator’s company and status. Use the row actions to edit, reassign, or change account status.',
      },
      {
        id: 'la-history',
        targetId: 'local-admins-history',
        route: '/app/local-admins',
        title: 'Check assignment history',
        explanation: 'The history panel records recent administrator assignment changes and who made them.',
      },
    ],
  },
  {
    id: 'space-inventory',
    path: '/app/space-inventory',
    title: 'Space Inventory',
    keywords: ['inventory', 'space inventory', 'catalog', 'facilities'],
    plainSummary:
      'Space Inventory holds the master list of all buildings, rooms, and facilities available on the platform.',
    tourSteps: [
      {
        id: 'si-overview',
        targetId: 'inventory-overview',
        route: '/app/space-inventory',
        title: 'Maintain central inventory',
        explanation: 'Add a central space here before assigning it to an organization. Existing spaces can be edited from their cards.',
      },
      {
        id: 'si-filters',
        targetId: 'inventory-filters',
        route: '/app/space-inventory',
        title: 'Find a central space',
        explanation: 'Search by name, building, type, or company, then filter by availability status and space type.',
      },
      {
        id: 'si-grid',
        targetId: 'inventory-grid',
        route: '/app/space-inventory',
        title: 'Review space details',
        explanation: 'Cards show the space type, building, floor, capacity, facilities, allocation, and status. Use the available actions to edit or update its status.',
      },
    ],
  },
  {
    id: 'space-allocation',
    path: '/app/space-allocation',
    title: 'Assignments',
    keywords: ['assignment', 'assignments', 'allocation', 'allocate', 'assign'],
    plainSummary:
      'Assignments lets platform admins assign specific rooms or floors from the master inventory to an organization.',
    tourSteps: [
      {
        id: 'sa-company',
        targetId: 'allocation-company',
        route: '/app/space-allocation',
        title: 'Choose an organization',
        explanation: 'Start by selecting an active company. The summary shows its current assigned spaces and local administrators.',
      },
      {
        id: 'sa-spaces',
        targetId: 'allocation-spaces',
        route: '/app/space-allocation',
        title: 'Choose available spaces',
        explanation: 'Select one or more unallocated spaces from central inventory. If none are available, add or free a space in Space Inventory first.',
      },
      {
        id: 'sa-confirm',
        targetId: 'allocation-confirm',
        route: '/app/space-allocation',
        title: 'Review and confirm',
        explanation: 'Check the target company and selected spaces, optionally add notes, and confirm the allocation when the details are correct.',
      },
      {
        id: 'sa-history',
        targetId: 'allocation-history',
        route: '/app/space-allocation',
        title: 'Review allocation history',
        explanation: 'Search and filter existing allocations by space, company, and status. Revoking an allocation returns the space to central inventory.',
      },
    ],
  },
  {
    id: 'users',
    path: '/app/users',
    title: 'Users',
    keywords: ['user', 'users', 'people', 'team', 'member', 'members', 'staff'],
    plainSummary:
      'Users is where workspace admins view team members, see their roles, and manage who has access to book spaces.',
    tourSteps: [
      {
        id: 'users-overview',
        targetId: 'users-overview',
        route: '/app/users',
        title: 'Manage workspace members',
        explanation: 'Use Add Member to create a workspace account and assign its department and role.',
      },
      {
        id: 'users-search',
        targetId: 'users-search',
        route: '/app/users',
        title: 'Find a member',
        explanation: 'Search by name or email and check the active member count.',
      },
      {
        id: 'users-list',
        targetId: 'users-list',
        route: '/app/users',
        title: 'Review roles and access',
        explanation: 'The member list shows each person’s email, department, role, and active status. Authorized admins can edit or change a member’s status.',
      },
    ],
  },
  {
    id: 'workflows',
    path: '/app/workflows',
    title: 'Workflows',
    keywords: ['workflow', 'workflows', 'rules', 'policy', 'policies'],
    plainSummary:
      'Workflows lets admins decide which bookings are confirmed automatically and which ones need a manager’s approval first.',
    tourSteps: [
      {
        id: 'wf-overview',
        targetId: 'workflows-overview',
        route: '/app/workflows',
        title: 'Understand booking policies',
        explanation: 'This page controls whether resource bookings are confirmed immediately or sent through a review chain.',
      },
      {
        id: 'wf-models',
        targetId: 'workflows-models',
        route: '/app/workflows',
        title: 'Compare policy types',
        explanation: 'Instant booking confirms a free slot directly; multi-tier policies route the request through sequential reviewers.',
      },
      {
        id: 'wf-mappings',
        targetId: 'workflows-mappings',
        route: '/app/workflows',
        title: 'Configure a resource policy',
        explanation: 'Each row shows the policy attached to a resource. Select Configure to choose instant booking or a multi-step review, then apply the policy.',
      },
    ],
  },
  {
    id: 'roles',
    path: '/app/roles',
    title: 'Roles',
    keywords: ['role', 'roles', 'permission', 'permissions', 'access'],
    plainSummary:
      'Roles clearly shows what each person (like an Employee, Manager, or Admin) is allowed to view and do in SpaceFlow.',
    tourSteps: [
      {
        id: 'roles-overview',
        targetId: 'roles-overview',
        route: '/app/roles',
        title: 'Role-based access',
        explanation: 'This page explains how workspace permissions are limited by both a person’s role and organizational scope.',
      },
      {
        id: 'roles-scope',
        targetId: 'roles-scope',
        route: '/app/roles',
        title: 'Understand access scope',
        explanation: 'Permissions apply only to the organization, department, or team a person is authorized to access.',
      },
      {
        id: 'roles-matrix',
        targetId: 'roles-matrix',
        route: '/app/roles',
        title: 'Read the permission matrix',
        explanation: 'Rows list workspace roles, columns list actions, and cells show whether the action is permitted, restricted, or scoped.',
      },
    ],
  },
  {
    id: 'platform-settings',
    path: '/app/platform-settings',
    title: 'Platform Settings',
    keywords: ['setting', 'settings', 'platform settings', 'config', 'configuration'],
    plainSummary:
      'Platform Settings is where super admins adjust global options that apply across the entire SpaceFlow platform.',
    tourSteps: [
      {
        id: 'ps-nav',
        targetId: 'nav-/app/platform-settings',
        route: '/app/platform-settings',
        title: 'Platform settings',
        explanation: 'Open Platform Settings from this navigation item to manage platform-wide policies and preferences.',
      },
      {
        id: 'ps-overview',
        targetId: 'platform-settings-overview',
        route: '/app/platform-settings',
        title: 'Platform-wide configuration',
        explanation: 'Only platform administrators can change these settings; edits affect the entire SpaceFlow platform.',
      },
      {
        id: 'ps-form',
        targetId: 'platform-settings-form',
        route: '/app/platform-settings',
        title: 'Set platform identity and security',
        explanation: 'Update the platform name, support email, session timeout, and optional maintenance notice.',
      },
      {
        id: 'ps-policies',
        targetId: 'platform-settings-policies',
        route: '/app/platform-settings',
        title: 'Set defaults and save',
        explanation: 'Choose default approval and public registration policies. Save Settings applies changes and records them in Activity Logs.',
      },
    ],
  },
  {
    id: 'profile',
    path: '/app/profile',
    title: 'Profile',
    keywords: ['profile', 'account', 'my account', 'password', 'me'],
    plainSummary:
      'Profile shows your personal account details, your current role, and your organization.',
    tourSteps: [
      {
        id: 'prof-menu',
        targetId: 'topbar-profile-menu',
        route: '/app/profile',
        title: 'Account menu',
        explanation: 'Open this profile menu to reach your account details. Choose View profile to review your workspace membership and access.',
      },
      {
        id: 'prof-identity',
        targetId: 'profile-identity',
        route: '/app/profile',
        title: 'Your account identity',
        explanation: 'Review your name, email, organization, and assigned role here. Sign Out ends the current session.',
      },
      {
        id: 'prof-access',
        targetId: 'profile-access',
        route: '/app/profile',
        title: 'Check your workspace scope',
        explanation: 'Your department, team, organization, and role scope explain which workspace information is available to you.',
      },
      {
        id: 'prof-permissions',
        targetId: 'profile-permissions',
        route: '/app/profile',
        title: 'Review active permissions',
        explanation: 'These labels summarize actions currently enabled for your role and scope.',
      },
    ],
  },
];

export function getAccessibleSections(session) {
  const routes = getAccessibleRoutes(session);
  const paths = new Set(routes.map((route) => route.path));
  return SECTION_KNOWLEDGE.filter((section) => paths.has(section.path));
}

export function answerGuideQuestion(rawQuery, session) {
  const query = String(rawQuery || '').trim();
  const normalized = query.toLowerCase();
  const accessible = getAccessibleSections(session);

  if (!normalized) {
    return {
      reply: 'Ask me anything about SpaceFlow—like how to book a room, what Audit Logs do, or where to find a section.',
      matchedSection: null,
      offerTour: false,
    };
  }

  // Greeting / thanks
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(normalized)) {
    return {
      reply: 'Hi there! Ask me about any part of your dashboard, or pick one of the quick options below.',
      matchedSection: null,
      offerTour: false,
    };
  }

  if (/\b(thanks|thank you|thx)\b/.test(normalized)) {
    return {
      reply: 'You’re very welcome! Let me know if you need help with anything else.',
      matchedSection: null,
      offerTour: false,
    };
  }

  const wantsTour = /\b(tour|walkthrough|walk me through|show me around|guide me)\b/.test(normalized);
  const wantsNavigate = /\b(take me|go to|open|navigate|bring me)\b/.test(normalized);

  // Score sections by keyword match
  let bestMatch = null;
  let bestScore = 0;

  for (const section of SECTION_KNOWLEDGE) {
    let score = 0;
    for (const kw of section.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = section;
    }
  }

  if (bestMatch) {
    const isAccessible = accessible.some((s) => s.id === bestMatch.id);
    if (!isAccessible) {
      return {
        reply: `${bestMatch.title} is only available to certain roles (for example, administrators). ${bestMatch.plainSummary}`,
        matchedSection: null,
        offerTour: false,
      };
    }

    if (wantsNavigate) {
      return {
        reply: `Sure! You can jump straight to ${bestMatch.title} below, or take a quick guided tour if you’d like.`,
        matchedSection: bestMatch,
        offerTour: true,
        suggestNavigate: true,
      };
    }

    if (wantsTour) {
      return {
        reply: `Here’s a quick summary: ${bestMatch.plainSummary} Would you like me to start a guided tour of ${bestMatch.title}?`,
        matchedSection: bestMatch,
        offerTour: true,
      };
    }

    return {
      reply: `${bestMatch.plainSummary} Would you like a quick guided tour of ${bestMatch.title}?`,
      matchedSection: bestMatch,
      offerTour: true,
    };
  }

  // General "how do I..." help
  if (/how (do|can) i/.test(normalized)) {
    const canReserve = accessible.some((s) => s.id === 'reservations');
    if (canReserve) {
      return {
        reply:
          'To book a room or desk, check Availability to see open times, then head to Reservations to pick your space and confirm. You can also ask me about any specific page!',
        matchedSection: accessible.find((s) => s.id === 'reservations') || null,
        offerTour: true,
      };
    }
  }

  const sectionNames = accessible.slice(0, 4).map((s) => s.title).join(', ');
  return {
    reply: `I can explain or walk you through any section in your workspace—like ${sectionNames}. Which one would you like to know about?`,
    matchedSection: null,
    offerTour: false,
  };
}
