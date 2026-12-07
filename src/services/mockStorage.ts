import type { Incident, IncidentHistoryItem, UserProfile } from '../types';

const USERS_KEY = 'campusshield_users';
const INCIDENTS_KEY = 'campusshield_incidents';
const HISTORY_KEY = 'campusshield_history';
const SESSION_KEY = 'campusshield_session';

// Pre-seeded users for testing/demo
export const DEFAULT_USERS: (UserProfile & { passwordHash: string })[] = [
  {
    uid: 'demo-student-001',
    name: 'Alex Rivera',
    email: 'student@campus.edu',
    passwordHash: 'student123',
    role: 'student',
    studentId: 'CS-2024-891',
    phone: '+1 (555) 234-5678',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    uid: 'demo-security-001',
    name: 'Officer Marcus Vance',
    email: 'security@campus.edu',
    passwordHash: 'security123',
    role: 'security',
    phone: '+1 (555) 888-9911',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    uid: 'demo-admin-001',
    name: 'Chief Reynolds',
    email: 'admin@campus.edu',
    passwordHash: 'admin123',
    role: 'admin',
    phone: '+1 (555) 888-0000',
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
];

// Pre-seeded incidents
export const DEFAULT_INCIDENTS: Incident[] = [
  {
    id: 'INC-2026-001',
    reporterUid: 'demo-student-001',
    reporterName: 'Alex Rivera',
    reporterEmail: 'student@campus.edu',
    reporterPhone: '+1 (555) 234-5678',
    category: 'Medical Emergency',
    location: 'Central Library (2nd Floor Reading Room)',
    coordinates: { lat: 37.4285, lng: -122.1685 },
    description: 'A student fainted near the study pods. Conscious now but feeling dizzy and having trouble standing up. First aid requested immediately.',
    status: 'In Progress',
    priority: 'Critical',
    responseNote: 'Campus First Responder Unit dispatched with stretcher and basic vitals kit.',
    assignedTo: 'Officer Marcus Vance',
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60000).toISOString(),
  },
  {
    id: 'INC-2026-002',
    reporterUid: 'demo-student-002',
    reporterName: 'Sarah Jenkins',
    reporterEmail: 'sarah.j@campus.edu',
    reporterPhone: '+1 (555) 345-6789',
    category: 'Security Threat',
    location: 'Student & Staff Parking Lot (Block C)',
    coordinates: { lat: 37.4239, lng: -122.1732 },
    description: 'Noticed an unknown individual trying car door handles and peering into vehicles. Wearing dark hoodie and backpack.',
    status: 'Reported',
    priority: 'High',
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: 'INC-2026-003',
    reporterUid: 'demo-student-001',
    reporterName: 'Alex Rivera',
    reporterEmail: 'student@campus.edu',
    reporterPhone: '+1 (555) 234-5678',
    category: 'Fire',
    location: 'Science & Lab Complex (Room 304)',
    coordinates: { lat: 37.4292, lng: -122.1722 },
    description: 'Minor electrical smoke from the centrifuge power socket. Breaker tripped and fire extinguisher kept ready.',
    status: 'Resolved',
    priority: 'Critical',
    responseNote: 'Electrician and safety officer inspected. Faulty socket isolated, no open flames detected. Area cleared for normal access.',
    assignedTo: 'Officer Marcus Vance',
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
];

export const DEFAULT_HISTORY: IncidentHistoryItem[] = [
  {
    id: 'HIST-001',
    incidentId: 'INC-2026-001',
    newStatus: 'Reported',
    action: 'Incident Reported',
    actorUid: 'demo-student-001',
    actorName: 'Alex Rivera',
    actorRole: 'student',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
  },
  {
    id: 'HIST-002',
    incidentId: 'INC-2026-001',
    previousStatus: 'Reported',
    newStatus: 'Acknowledged',
    action: 'Security Acknowledged Report',
    actorUid: 'demo-security-001',
    actorName: 'Officer Marcus Vance',
    actorRole: 'security',
    note: 'Alert received at Central Command. Assigned to Patrol Unit 3.',
    timestamp: new Date(Date.now() - 35 * 60000).toISOString(),
  },
  {
    id: 'HIST-003',
    incidentId: 'INC-2026-001',
    previousStatus: 'Acknowledged',
    newStatus: 'In Progress',
    action: 'Unit Dispatched to Location',
    actorUid: 'demo-security-001',
    actorName: 'Officer Marcus Vance',
    actorRole: 'security',
    note: 'Campus First Responder Unit dispatched with stretcher and basic vitals kit.',
    timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
  },
  {
    id: 'HIST-004',
    incidentId: 'INC-2026-002',
    newStatus: 'Reported',
    action: 'Incident Reported',
    actorUid: 'demo-student-002',
    actorName: 'Sarah Jenkins',
    actorRole: 'student',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: 'HIST-005',
    incidentId: 'INC-2026-003',
    newStatus: 'Reported',
    action: 'Incident Reported',
    actorUid: 'demo-student-001',
    actorName: 'Alex Rivera',
    actorRole: 'student',
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'HIST-006',
    incidentId: 'INC-2026-003',
    previousStatus: 'Reported',
    newStatus: 'In Progress',
    action: 'Safety Team Dispatched',
    actorUid: 'demo-security-001',
    actorName: 'Officer Marcus Vance',
    actorRole: 'security',
    note: 'Electrician on site with thermal sensor.',
    timestamp: new Date(Date.now() - 3.5 * 3600000).toISOString(),
  },
  {
    id: 'HIST-007',
    incidentId: 'INC-2026-003',
    previousStatus: 'In Progress',
    newStatus: 'Resolved',
    action: 'Incident Resolved & Area Cleared',
    actorUid: 'demo-security-001',
    actorName: 'Officer Marcus Vance',
    actorRole: 'security',
    note: 'Electrician and safety officer inspected. Faulty socket isolated, no open flames detected. Area cleared for normal access.',
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
];

// In-browser real-time event bus
const channel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('campusshield_sync')
  : null;

export const notifyStorageChange = (type: string) => {
  if (channel) {
    channel.postMessage({ type, timestamp: Date.now() });
  }
};

export const onStorageEvent = (callback: (type: string) => void) => {
  if (!channel) return () => {};
  const handler = (event: MessageEvent) => {
    if (event.data?.type) callback(event.data.type);
  };
  channel.addEventListener('message', handler);
  return () => channel.removeEventListener('message', handler);
};

export function getStoredUsers(): (UserProfile & { passwordHash: string })[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USERS;
  }
}

export function saveStoredUsers(users: (UserProfile & { passwordHash: string })[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  notifyStorageChange('users');
}

export function getStoredIncidents(): Incident[] {
  try {
    const raw = localStorage.getItem(INCIDENTS_KEY);
    if (!raw) {
      localStorage.setItem(INCIDENTS_KEY, JSON.stringify(DEFAULT_INCIDENTS));
      return DEFAULT_INCIDENTS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_INCIDENTS;
  }
}

export function saveStoredIncidents(incidents: Incident[]) {
  localStorage.setItem(INCIDENTS_KEY, JSON.stringify(incidents));
  notifyStorageChange('incidents');
}

export function getStoredHistory(): IncidentHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(DEFAULT_HISTORY));
      return DEFAULT_HISTORY;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_HISTORY;
  }
}

export function saveStoredHistory(history: IncidentHistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  notifyStorageChange('history');
}

export function getStoredSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSession(user: UserProfile | null) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  notifyStorageChange('auth');
}
