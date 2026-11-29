import { createResource } from '../domain/models.js';
import { RESERVATION_STATUS } from '../domain/reservationStatus.js';
import { mockRepository } from '../data/mockRepository.js';
import { isPlatformAdmin } from './authorization.js';

function assertPlatformAdmin(session) {
  if (!isPlatformAdmin(session)) {
    throw new Error('Unauthorized: Platform Super Admin access is required.');
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function appendLog(draft, session, action, targetType, targetId, targetLabel, details) {
  draft.platformLogs.unshift({
    id: makeId('plog'),
    actorId: session.userId,
    actorName: session.user?.name || 'Platform Super Admin',
    action,
    targetType,
    targetId,
    targetLabel,
    details,
    timestamp: new Date().toISOString(),
  });
}

/* ── Overview & Reporting ── */
export function getPlatformOverview(session) {
  assertPlatformAdmin(session);
  const companies = mockRepository.listCompanies();
  const admins = mockRepository.listAllCompanyAdmins();
  const spaces = mockRepository.listCentralSpaces();
  const allocations = mockRepository.listSpaceAllocations();
  const logs = mockRepository.listPlatformLogs();

  const activeCompanies = companies.filter((c) => c.status === 'active').length;
  const inactiveOrSuspended = companies.filter((c) => c.status !== 'active').length;
  const allocatedSpaces = spaces.filter((s) => s.status === 'allocated').length;
  const availableSpaces = spaces.filter((s) => s.status === 'available').length;
  const maintenanceOrUnavailable = spaces.filter(
    (s) => s.status === 'maintenance' || s.status === 'unavailable',
  ).length;

  const companyBreakdown = companies.map((company) => {
    const companyAllocations = allocations.filter(
      (a) => a.companyId === company.id && a.status === 'active',
    );
    const companyAdmins = admins.filter((a) => a.companyId === company.id);
    const totalCapacity = companyAllocations.reduce((sum, alloc) => {
      const sp = spaces.find((s) => s.id === alloc.spaceId);
      return sum + (sp?.capacity || 0);
    }, 0);

    return {
      id: company.id,
      name: company.name,
      type: company.type,
      status: company.status,
      registeredAt: company.registeredAt,
      allocatedCount: companyAllocations.length,
      adminCount: companyAdmins.length,
      totalCapacity,
    };
  });

  const spaceTypeDistribution = Object.entries(
    spaces.reduce((acc, sp) => {
      if (sp.status === 'archived') return acc;
      acc[sp.type] = (acc[sp.type] || 0) + 1;
      return acc;
    }, {}),
  ).map(([type, count]) => ({ type, count }));

  return {
    stats: {
      totalCompanies: companies.length,
      activeCompanies,
      suspendedOrInactiveCompanies: inactiveOrSuspended,
      totalLocalAdmins: admins.length,
      totalSpaces: spaces.filter((s) => s.status !== 'archived').length,
      allocatedSpaces,
      unallocatedSpaces: availableSpaces,
      maintenanceOrUnavailableSpaces: maintenanceOrUnavailable,
    },
    companyBreakdown,
    spaceTypeDistribution,
    recentCompanies: [...companies]
      .sort((a, b) => String(b.registeredAt).localeCompare(String(a.registeredAt)))
      .slice(0, 5),
    recentAllocations: [...allocations]
      .sort((a, b) => String(b.allocatedAt).localeCompare(String(a.allocatedAt)))
      .slice(0, 5)
      .map((alloc) => ({
        ...alloc,
        spaceName: spaces.find((s) => s.id === alloc.spaceId)?.name || alloc.spaceId,
        companyName: companies.find((c) => c.id === alloc.companyId)?.name || alloc.companyId,
      })),
    recentLogs: logs.slice(0, 8),
  };
}

/* ── Company Management ── */
export function listPlatformCompanies(session) {
  assertPlatformAdmin(session);
  const companies = mockRepository.listCompanies();
  const admins = mockRepository.listAllCompanyAdmins();
  const spaces = mockRepository.listCentralSpaces();
  const allocations = mockRepository.listSpaceAllocations();

  return companies.map((company) => ({
    ...company,
    localAdmins: admins.filter((a) => a.companyId === company.id),
    allocatedSpaces: spaces.filter(
      (s) => s.allocatedCompanyId === company.id && s.status === 'allocated',
    ),
    allocationHistory: allocations.filter((a) => a.companyId === company.id),
  }));
}

export function createPlatformCompany(session, input) {
  assertPlatformAdmin(session);
  const name = String(input?.name || '').trim();
  const email = String(input?.email || '').trim().toLowerCase();
  const phone = String(input?.phone || '').trim();
  const address = String(input?.address || '').trim();
  const type = input?.type === 'education' ? 'education' : 'enterprise';

  if (name.length < 2) throw new Error('Company name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid company email is required.');

  return mockRepository.platformTransaction((draft) => {
    const duplicate = draft.companies.some(
      (c) => c.name.toLowerCase() === name.toLowerCase() || (c.email && c.email.toLowerCase() === email),
    );
    if (duplicate) {
      throw new Error('A company with this name or email already exists.');
    }

    const companyId = makeId('company');
    const newCompany = {
      id: companyId,
      name,
      type,
      email,
      phone,
      address,
      status: 'active',
      registeredAt: new Date().toISOString(),
    };
    draft.companies.push(newCompany);

    // Ensure a default department exists for tenant resource/user scaffolding
    draft.departments.push({
      id: makeId('department'),
      companyId,
      name: 'Operations',
    });

    appendLog(
      draft,
      session,
      'company.registered',
      'company',
      companyId,
      name,
      `Registered ${type} company ${name} (${email}).`,
    );

    return newCompany;
  });
}

export function updatePlatformCompany(session, companyId, updates) {
  assertPlatformAdmin(session);
  const name = String(updates?.name || '').trim();
  const email = String(updates?.email || '').trim().toLowerCase();
  if (name.length < 2) throw new Error('Company name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid company email is required.');

  return mockRepository.platformTransaction((draft) => {
    const company = draft.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Company not found.');

    const duplicate = draft.companies.some(
      (c) =>
        c.id !== companyId &&
        (c.name.toLowerCase() === name.toLowerCase() || (c.email && c.email.toLowerCase() === email)),
    );
    if (duplicate) throw new Error('Another company already uses this name or email.');

    company.name = name;
    company.email = email;
    company.phone = String(updates?.phone || '').trim();
    company.address = String(updates?.address || '').trim();
    company.type = updates?.type === 'education' ? 'education' : 'enterprise';

    appendLog(
      draft,
      session,
      'company.updated',
      'company',
      company.id,
      company.name,
      `Updated profile details for ${company.name}.`,
    );

    return company;
  });
}

export function setPlatformCompanyStatus(session, companyId, nextStatus) {
  assertPlatformAdmin(session);
  if (!['active', 'suspended', 'inactive'].includes(nextStatus)) {
    throw new Error('Invalid company status.');
  }

  return mockRepository.platformTransaction((draft) => {
    const company = draft.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Company not found.');
    const prev = company.status;
    company.status = nextStatus;

    appendLog(
      draft,
      session,
      `company.${nextStatus}`,
      'company',
      company.id,
      company.name,
      `Changed ${company.name} status from ${prev} to ${nextStatus}.`,
    );

    return company;
  });
}

/* ── Local Admin Management ── */
export function listLocalAdmins(session) {
  assertPlatformAdmin(session);
  const admins = mockRepository.listAllCompanyAdmins();
  const companies = new Map(mockRepository.listCompanies().map((c) => [c.id, c]));
  const history = mockRepository.listAdminAssignmentHistory();

  return {
    admins: admins.map((admin) => ({
      ...admin,
      companyName: companies.get(admin.companyId)?.name || 'Unassigned',
      companyStatus: companies.get(admin.companyId)?.status || 'inactive',
    })),
    assignmentHistory: history,
  };
}

export function createLocalAdmin(session, input) {
  assertPlatformAdmin(session);
  const name = String(input?.name || '').trim();
  const email = String(input?.email || '').trim().toLowerCase();
  const companyId = String(input?.companyId || '').trim();

  if (name.length < 2) throw new Error('Administrator name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid administrator email is required.');
  if (!companyId) throw new Error('Please select a target company.');

  return mockRepository.platformTransaction((draft) => {
    const company = draft.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Target company not found.');
    if (draft.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }

    const userId = makeId('user-admin');
    // Password is never exposed or returned; invitation workflow sets demo placeholder in mock store
    draft.users.push({
      id: userId,
      companyId,
      name,
      email,
      status: 'active',
      invitedAt: new Date().toISOString(),
      demoPassword: 'demo123',
    });

    const dept = draft.departments.find((d) => d.companyId === companyId) || null;
    draft.memberships.push({
      id: makeId('membership'),
      userId,
      companyId,
      departmentId: dept?.id ?? null,
      teamId: null,
    });

    draft.roleAssignments.push({
      id: makeId('ra'),
      userId,
      companyId,
      roleId: 'role-company-admin',
      scope: 'company',
      scopeId: companyId,
    });

    draft.adminAssignmentHistory.unshift({
      id: makeId('adm-hist'),
      userId,
      userName: name,
      companyId,
      companyName: company.name,
      action: 'assigned',
      actorName: session.user?.name || 'Platform Super Admin',
      timestamp: new Date().toISOString(),
    });

    appendLog(
      draft,
      session,
      'local_admin.created',
      'user',
      userId,
      name,
      `Invited Local Admin ${name} (${email}) and assigned to ${company.name}.`,
    );

    return { id: userId, name, email, companyId, status: 'active' };
  });
}

export function updateLocalAdmin(session, userId, updates) {
  assertPlatformAdmin(session);
  const name = String(updates?.name || '').trim();
  const email = String(updates?.email || '').trim().toLowerCase();
  if (name.length < 2) throw new Error('Administrator name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid email is required.');

  return mockRepository.platformTransaction((draft) => {
    const user = draft.users.find((u) => u.id === userId);
    if (!user) throw new Error('Local Admin not found.');
    if (draft.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) {
      throw new Error('Another user already uses this email.');
    }

    user.name = name;
    user.email = email;

    appendLog(
      draft,
      session,
      'local_admin.updated',
      'user',
      user.id,
      name,
      `Updated Local Admin details for ${name}.`,
    );

    return { id: user.id, name: user.name, email: user.email, companyId: user.companyId };
  });
}

export function setLocalAdminStatus(session, userId, status) {
  assertPlatformAdmin(session);
  if (!['active', 'inactive'].includes(status)) throw new Error('Invalid status.');

  return mockRepository.platformTransaction((draft) => {
    const user = draft.users.find((u) => u.id === userId);
    if (!user) throw new Error('Local Admin not found.');
    user.status = status;

    appendLog(
      draft,
      session,
      `local_admin.${status}`,
      'user',
      user.id,
      user.name,
      `${status === 'active' ? 'Activated' : 'Deactivated'} Local Admin ${user.name}.`,
    );

    return { id: user.id, status };
  });
}

export function reassignLocalAdmin(session, userId, targetCompanyId) {
  assertPlatformAdmin(session);
  return mockRepository.platformTransaction((draft) => {
    const user = draft.users.find((u) => u.id === userId);
    if (!user) throw new Error('Local Admin not found.');
    const targetCompany = draft.companies.find((c) => c.id === targetCompanyId);
    if (!targetCompany) throw new Error('Target company not found.');
    if (user.companyId === targetCompanyId) {
      throw new Error('Local Admin is already assigned to this company.');
    }

    user.companyId = targetCompanyId;
    const dept = draft.departments.find((d) => d.companyId === targetCompanyId) || null;
    const membership = draft.memberships.find((m) => m.userId === userId);
    if (membership) {
      membership.companyId = targetCompanyId;
      membership.departmentId = dept?.id ?? null;
      membership.teamId = null;
    }

    draft.roleAssignments
      .filter((ra) => ra.userId === userId && ra.roleId === 'role-company-admin')
      .forEach((ra) => {
        ra.companyId = targetCompanyId;
        ra.scopeId = targetCompanyId;
      });

    draft.adminAssignmentHistory.unshift({
      id: makeId('adm-hist'),
      userId: user.id,
      userName: user.name,
      companyId: targetCompany.id,
      companyName: targetCompany.name,
      action: 'reassigned',
      actorName: session.user?.name || 'Platform Super Admin',
      timestamp: new Date().toISOString(),
    });

    appendLog(
      draft,
      session,
      'local_admin.reassigned',
      'user',
      user.id,
      user.name,
      `Reassigned Local Admin ${user.name} to ${targetCompany.name}.`,
    );

    return { id: user.id, companyId: targetCompanyId };
  });
}

/* ── Central Space Inventory ── */
export function listCentralSpaces(session) {
  assertPlatformAdmin(session);
  const spaces = mockRepository.listCentralSpaces();
  const companies = new Map(mockRepository.listCompanies().map((c) => [c.id, c]));
  return spaces.map((sp) => ({
    ...sp,
    allocatedCompanyName: sp.allocatedCompanyId ? companies.get(sp.allocatedCompanyId)?.name || 'Unknown' : null,
  }));
}

export function createCentralSpace(session, input) {
  assertPlatformAdmin(session);
  const name = String(input?.name || '').trim();
  const type = String(input?.type || 'Meeting Room').trim();
  const building = String(input?.building || '').trim();
  const floor = String(input?.floor || '').trim();
  const location = String(input?.location || '').trim();
  const capacity = Number(input?.capacity);
  const facilities = Array.isArray(input?.facilities)
    ? input.facilities
    : String(input?.facilities || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  const description = String(input?.description || '').trim();

  if (name.length < 2) throw new Error('Space name is required.');
  if (!building || !floor) throw new Error('Building and floor are required.');
  if (!Number.isInteger(capacity) || capacity < 1) throw new Error('Capacity must be a positive integer.');

  return mockRepository.platformTransaction((draft) => {
    if (draft.centralSpaces.some((s) => s.name.toLowerCase() === name.toLowerCase() && s.status !== 'archived')) {
      throw new Error('An active space with this name already exists in central inventory.');
    }

    const space = {
      id: makeId('cspace'),
      name,
      type,
      building,
      floor,
      location: location || `${building} · ${floor}`,
      capacity,
      facilities,
      description,
      status: 'available',
      allocatedCompanyId: null,
      linkedResourceId: null,
      createdAt: new Date().toISOString(),
    };
    draft.centralSpaces.push(space);

    appendLog(
      draft,
      session,
      'space.created',
      'space',
      space.id,
      space.name,
      `Added ${space.name} (${space.type}, cap ${space.capacity}) to central inventory.`,
    );

    return space;
  });
}

export function updateCentralSpace(session, spaceId, updates) {
  assertPlatformAdmin(session);
  const name = String(updates?.name || '').trim();
  const capacity = Number(updates?.capacity);
  if (name.length < 2) throw new Error('Space name is required.');
  if (!Number.isInteger(capacity) || capacity < 1) throw new Error('Capacity must be a positive integer.');

  return mockRepository.platformTransaction((draft) => {
    const space = draft.centralSpaces.find((s) => s.id === spaceId);
    if (!space) throw new Error('Space not found.');

    space.name = name;
    space.type = String(updates?.type || space.type).trim();
    space.building = String(updates?.building || space.building).trim();
    space.floor = String(updates?.floor || space.floor).trim();
    space.location = String(updates?.location || space.location).trim();
    space.capacity = capacity;
    space.description = String(updates?.description ?? space.description).trim();
    if (updates?.facilities !== undefined) {
      space.facilities = Array.isArray(updates.facilities)
        ? updates.facilities
        : String(updates.facilities)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }

    // Sync linked tenant resource if allocated
    if (space.linkedResourceId) {
      const res = draft.resources.find((r) => r.id === space.linkedResourceId);
      if (res) {
        res.name = space.name;
        res.category = space.type;
        res.floor = space.floor;
        res.location = `${space.building} · ${space.location}`;
        res.capacity = space.capacity;
        res.description = space.description;
      }
    }

    appendLog(
      draft,
      session,
      'space.updated',
      'space',
      space.id,
      space.name,
      `Updated central space ${space.name}.`,
    );

    return space;
  });
}

export function setCentralSpaceStatus(session, spaceId, nextStatus) {
  assertPlatformAdmin(session);
  if (!['available', 'maintenance', 'unavailable', 'archived'].includes(nextStatus)) {
    throw new Error('Invalid space status.');
  }

  return mockRepository.platformTransaction((draft) => {
    const space = draft.centralSpaces.find((s) => s.id === spaceId);
    if (!space) throw new Error('Space not found.');
    if (space.status === 'allocated' || space.allocatedCompanyId) {
      throw new Error('Revoke the active company allocation before changing this space status.');
    }

    space.status = nextStatus;

    appendLog(
      draft,
      session,
      `space.${nextStatus}`,
      'space',
      space.id,
      space.name,
      `Marked ${space.name} as ${nextStatus}.`,
    );

    return space;
  });
}

/* ── Space Allocation Management ── */
export function listSpaceAllocations(session) {
  assertPlatformAdmin(session);
  const allocations = mockRepository.listSpaceAllocations();
  const spaces = new Map(mockRepository.listCentralSpaces().map((s) => [s.id, s]));
  const companies = new Map(mockRepository.listCompanies().map((c) => [c.id, c]));

  return allocations.map((alloc) => ({
    ...alloc,
    space: spaces.get(alloc.spaceId) || null,
    company: companies.get(alloc.companyId) || null,
  }));
}

export function allocateSpacesToCompany(session, { companyId, spaceIds, notes = '' }) {
  assertPlatformAdmin(session);
  if (!companyId) throw new Error('Please select an active company.');
  if (!Array.isArray(spaceIds) || spaceIds.length === 0) {
    throw new Error('Select at least one available space to allocate.');
  }

  return mockRepository.platformTransaction((draft) => {
    const company = draft.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Company not found.');
    if (company.status !== 'active') {
      throw new Error('Only active companies can receive new space allocations.');
    }

    const created = [];
    for (const spaceId of spaceIds) {
      const space = draft.centralSpaces.find((s) => s.id === spaceId);
      if (!space) throw new Error(`Space ${spaceId} not found.`);
      if (space.status !== 'available' || space.allocatedCompanyId) {
        throw new Error(`Conflict: "${space.name}" is not available for allocation.`);
      }
      const existingActive = draft.spaceAllocations.some(
        (a) => a.spaceId === spaceId && a.status === 'active',
      );
      if (existingActive) {
        throw new Error(`Conflict: "${space.name}" already has an active allocation.`);
      }

      const resourceId = makeId('resource');
      const tenantResource = createResource({
        id: resourceId,
        companyId,
        name: space.name,
        category: space.type,
        kind: 'reusable',
        departmentIds: [],
        teamIds: [],
        status: 'available',
        location: `${space.building} · ${space.location}`,
        floor: space.floor,
        capacity: space.capacity,
        description: space.description,
        utilization: 0,
        approvalPolicy: {
          requiresApproval: Boolean(draft.platformSettings?.defaultApprovalRequired),
          steps: draft.platformSettings?.defaultApprovalRequired
            ? [{ id: 'company-admin-review', label: 'Company Admin review', roleIds: ['role-company-admin'] }]
            : [],
        },
      });
      draft.resources.push(tenantResource);

      const allocation = {
        id: makeId('alloc'),
        spaceId: space.id,
        companyId,
        linkedResourceId: resourceId,
        allocatedBy: session.userId,
        allocatedAt: new Date().toISOString(),
        revokedAt: null,
        status: 'active',
        notes: String(notes || '').trim(),
      };
      draft.spaceAllocations.unshift(allocation);

      space.status = 'allocated';
      space.allocatedCompanyId = companyId;
      space.linkedResourceId = resourceId;

      appendLog(
        draft,
        session,
        'space.allocated',
        'allocation',
        allocation.id,
        `${space.name} → ${company.name}`,
        `Allocated ${space.name} to ${company.name}.`,
      );
      created.push(allocation);
    }

    return created;
  });
}

export function revokeSpaceAllocation(session, allocationId, reason = '') {
  assertPlatformAdmin(session);

  return mockRepository.platformTransaction((draft) => {
    const alloc = draft.spaceAllocations.find((a) => a.id === allocationId);
    if (!alloc) throw new Error('Allocation record not found.');
    if (alloc.status !== 'active') throw new Error('Allocation is already revoked.');

    // Check active/pending/confirmed reservations before revoking
    if (alloc.linkedResourceId) {
      const blockingReservations = draft.reservations.filter(
        (r) =>
          r.resourceId === alloc.linkedResourceId &&
          [RESERVATION_STATUS.pending, RESERVATION_STATUS.confirmed].includes(r.status),
      );
      if (blockingReservations.length > 0) {
        throw new Error(
          `Cannot revoke: ${blockingReservations.length} active or pending reservation(s) exist on this space.`,
        );
      }

      const res = draft.resources.find((r) => r.id === alloc.linkedResourceId);
      if (res) {
        res.status = 'unavailable';
      }
    }

    alloc.status = 'revoked';
    alloc.revokedAt = new Date().toISOString();
    alloc.revokeReason = String(reason || '').trim();

    const space = draft.centralSpaces.find((s) => s.id === alloc.spaceId);
    const company = draft.companies.find((c) => c.id === alloc.companyId);
    if (space) {
      space.status = 'available';
      space.allocatedCompanyId = null;
      space.linkedResourceId = null;
    }

    appendLog(
      draft,
      session,
      'space.revoked',
      'allocation',
      alloc.id,
      `${space?.name || alloc.spaceId} ✕ ${company?.name || alloc.companyId}`,
      `Revoked allocation of ${space?.name || alloc.spaceId} from ${company?.name || alloc.companyId}.`,
    );

    return alloc;
  });
}

/* ── Activity Logs & Platform Settings ── */
export function listPlatformActivityLogs(session) {
  assertPlatformAdmin(session);
  return mockRepository.listPlatformLogs();
}

export function getPlatformSettings(session) {
  assertPlatformAdmin(session);
  return mockRepository.getPlatformSettings();
}

export function updatePlatformSettings(session, updates) {
  assertPlatformAdmin(session);
  const platformName = String(updates?.platformName || '').trim();
  const supportEmail = String(updates?.supportEmail || '').trim();
  const sessionTimeoutMinutes = Number(updates?.sessionTimeoutMinutes || 60);

  if (platformName.length < 2) throw new Error('Platform name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) throw new Error('Valid support email is required.');
  if (!Number.isFinite(sessionTimeoutMinutes) || sessionTimeoutMinutes < 5) {
    throw new Error('Session timeout must be at least 5 minutes.');
  }

  return mockRepository.platformTransaction((draft) => {
    draft.platformSettings = {
      ...draft.platformSettings,
      platformName,
      supportEmail,
      defaultApprovalRequired: Boolean(updates?.defaultApprovalRequired),
      allowSelfRegistration: Boolean(updates?.allowSelfRegistration),
      maintenanceBanner: String(updates?.maintenanceBanner || '').trim(),
      sessionTimeoutMinutes,
    };

    appendLog(
      draft,
      session,
      'settings.updated',
      'settings',
      'platform-settings',
      platformName,
      `Updated global platform settings (${platformName}).`,
    );

    return draft.platformSettings;
  });
}
