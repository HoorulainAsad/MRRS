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
        route: null,
        title: 'Dashboard Overview',
        explanation: 'This is your home base in SpaceFlow—everything important for your day starts here.',
      },
      {
        id: 'dash-main',
        targetId: null,
        route: '/app/dashboard',
        title: 'Today at a glance',
        explanation: 'Here you can see your upcoming reservations, quick booking shortcuts, and recent workspace updates.',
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
        route: null,
        title: 'Reservations',
        explanation: 'Open Reservations whenever you want to book a space or check on bookings you already made.',
      },
      {
        id: 'res-page',
        targetId: null,
        route: '/app/reservations',
        title: 'Manage your bookings',
        explanation: 'You can see whether each booking is confirmed or waiting for approval, and make changes anytime.',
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
        id: 'avail-nav',
        targetId: 'nav-/app/availability',
        route: null,
        title: 'Availability',
        explanation: 'Check Availability first when you want to see which spaces are open at a specific time.',
      },
      {
        id: 'avail-page',
        targetId: null,
        route: '/app/availability',
        title: 'Live schedule view',
        explanation: 'Pick a date and browse open time slots across rooms and shared desks.',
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
        id: 'rsrc-nav',
        targetId: 'nav-/app/resources',
        route: null,
        title: 'Resources',
        explanation: 'Resources lists every bookable room, desk, and piece of equipment in your organization.',
      },
      {
        id: 'rsrc-page',
        targetId: null,
        route: '/app/resources',
        title: 'Browse spaces & gear',
        explanation: 'Check room capacity, location, and amenities before choosing the right space for your team.',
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
        id: 'checkin-nav',
        targetId: 'nav-/app/check-in',
        route: null,
        title: 'Check-in',
        explanation: 'Use Check-in when you arrive at your booked room or desk.',
      },
      {
        id: 'checkin-page',
        targetId: null,
        route: '/app/check-in',
        title: 'Confirm your arrival',
        explanation: 'A quick tap confirms you are using the space so it is not released to someone else.',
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
        id: 'app-nav',
        targetId: 'nav-/app/approvals',
        route: null,
        title: 'Approvals',
        explanation: 'Here you can review booking requests waiting for a manager or admin decision.',
      },
      {
        id: 'app-page',
        targetId: null,
        route: '/app/approvals',
        title: 'Approve or decline requests',
        explanation: 'Review who requested the space, the time slot, and approve or decline with one click.',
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
        id: 'notif-nav',
        targetId: 'nav-/app/notifications',
        route: null,
        title: 'Notifications',
        explanation: 'All updates about your reservations and approvals appear here.',
      },
      {
        id: 'notif-page',
        targetId: null,
        route: '/app/notifications',
        title: 'Stay in the loop',
        explanation: 'Check recent alerts so you never miss a booking confirmation or schedule change.',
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
        id: 'rep-nav',
        targetId: 'nav-/app/reports',
        route: null,
        title: 'Reports & Analytics',
        explanation: 'Open Reports & Analytics to see how your rooms and desks are being used.',
      },
      {
        id: 'rep-page',
        targetId: null,
        route: '/app/reports',
        title: 'Clear usage insights',
        explanation: 'Spot popular spaces, peak hours, and overall booking trends at a glance.',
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
        id: 'audit-nav',
        targetId: 'nav-/app/activity-logs',
        route: null,
        title: 'Audit Logs',
        explanation: 'Audit Logs keep a reliable record of important actions taken across the platform.',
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
        id: 'org-nav',
        targetId: 'nav-/app/organizations',
        route: null,
        title: 'Organizations',
        explanation: 'Manage all registered companies and their workspace status here.',
      },
      {
        id: 'org-page',
        targetId: null,
        route: '/app/organizations',
        title: 'Company directory',
        explanation: 'Review organization details, verification status, and active workspaces.',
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
        id: 'la-nav',
        targetId: 'nav-/app/local-admins',
        route: null,
        title: 'Local Admins',
        explanation: 'See who manages each organization’s day-to-day workspace.',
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
        id: 'si-nav',
        targetId: 'nav-/app/space-inventory',
        route: null,
        title: 'Space Inventory',
        explanation: 'Browse and maintain the central catalog of spaces here.',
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
        id: 'sa-nav',
        targetId: 'nav-/app/space-allocation',
        route: null,
        title: 'Assignments',
        explanation: 'Assign central spaces to active organizations from this section.',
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
        id: 'users-nav',
        targetId: 'nav-/app/users',
        route: null,
        title: 'Users',
        explanation: 'Manage the people in your organization and their workspace access here.',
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
        id: 'wf-nav',
        targetId: 'nav-/app/workflows',
        route: null,
        title: 'Workflows',
        explanation: 'Configure who needs to review and approve different types of bookings.',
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
        id: 'roles-nav',
        targetId: 'nav-/app/roles',
        route: null,
        title: 'Roles',
        explanation: 'Review what permissions each role has across your workspace.',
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
        route: null,
        title: 'Platform Settings',
        explanation: 'Adjust global defaults and platform-wide preferences here.',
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
        id: 'prof-nav',
        targetId: 'nav-/app/profile',
        route: null,
        title: 'Profile',
        explanation: 'Check your personal details and workspace role anytime from Profile.',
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
