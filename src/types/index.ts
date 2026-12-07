export type UserRole = 'student' | 'security' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  studentId?: string;
  phone?: string;
  createdAt?: string;
}

export type IncidentCategory =
  | 'Medical Emergency'
  | 'Fire'
  | 'Security Threat'
  | 'Harassment'
  | 'Accident'
  | 'Other';

export type IncidentStatus =
  | 'Reported'
  | 'Acknowledged'
  | 'In Progress'
  | 'Resolved';

export type IncidentPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface Incident {
  id: string;
  reporterUid: string;
  reporterName: string;
  reporterEmail: string;
  reporterPhone?: string;
  category: IncidentCategory;
  location: string;
  coordinates?: GeoCoordinates;
  description: string;
  status: IncidentStatus;
  priority: IncidentPriority;
  responseNote?: string;
  assignedTo?: string;
  createdAt: string; // ISO string for easy rendering & JSON serialization
  updatedAt: string;
  resolvedAt?: string;
}

export interface IncidentHistoryItem {
  id: string;
  incidentId: string;
  previousStatus?: IncidentStatus;
  newStatus: IncidentStatus;
  action: string;
  actorUid: string;
  actorName: string;
  actorRole: UserRole;
  note?: string;
  timestamp: string; // ISO string
}

export interface EmergencyLocationOption {
  id: string;
  label: string;
  zone: string;
  coordinates: GeoCoordinates;
}

// Campus Center Anchor (Real-world reference campus coordinates)
export const CAMPUS_CENTER: GeoCoordinates = {
  lat: 37.4275,
  lng: -122.1697,
};

export const CAMPUS_LOCATIONS: EmergencyLocationOption[] = [
  {
    id: 'academic-block',
    label: 'Academic Block (Main Lecture Halls)',
    zone: 'North Campus',
    coordinates: { lat: 37.4278, lng: -122.1702 },
  },
  {
    id: 'library',
    label: 'Central Library',
    zone: 'North Campus',
    coordinates: { lat: 37.4285, lng: -122.1685 },
  },
  {
    id: 'science-complex',
    label: 'Science & Lab Complex',
    zone: 'North Campus',
    coordinates: { lat: 37.4292, lng: -122.1722 },
  },
  {
    id: 'hostel-boys',
    label: 'Boys Hostel Complex',
    zone: 'South Campus',
    coordinates: { lat: 37.4248, lng: -122.1662 },
  },
  {
    id: 'hostel-girls',
    label: 'Girls Hostel Complex',
    zone: 'South Campus',
    coordinates: { lat: 37.4255, lng: -122.1648 },
  },
  {
    id: 'cafeteria',
    label: 'Central Cafeteria & Food Court',
    zone: 'Central Campus',
    coordinates: { lat: 37.4268, lng: -122.1712 },
  },
  {
    id: 'main-gate',
    label: 'Main Campus Security Gate',
    zone: 'Entrance',
    coordinates: { lat: 37.4232, lng: -122.1682 },
  },
  {
    id: 'sports-ground',
    label: 'Sports Complex & Stadium',
    zone: 'West Campus',
    coordinates: { lat: 37.4302, lng: -122.1642 },
  },
  {
    id: 'parking-area',
    label: 'Student & Staff Parking Lot',
    zone: 'East Campus',
    coordinates: { lat: 37.4239, lng: -122.1732 },
  },
  {
    id: 'health-center',
    label: 'Student Health & Medical Center',
    zone: 'Central Campus',
    coordinates: { lat: 37.4262, lng: -122.1678 },
  },
  {
    id: 'other',
    label: 'Other Campus Area',
    zone: 'General',
    coordinates: { lat: 37.4275, lng: -122.1697 },
  },
];

export const INCIDENT_CATEGORIES: {
  category: IncidentCategory;
  description: string;
  severity: IncidentPriority;
  iconName: string;
  color: string;
}[] = [
  {
    category: 'Medical Emergency',
    description: 'Sudden illness, collapse, severe injury, or trauma',
    severity: 'Critical',
    iconName: 'HeartPulse',
    color: 'rose',
  },
  {
    category: 'Fire',
    description: 'Fire breakout, smoke, chemical hazard, or electrical spark',
    severity: 'Critical',
    iconName: 'Flame',
    color: 'orange',
  },
  {
    category: 'Security Threat',
    description: 'Suspicious intruder, physical violence, weapon, or theft',
    severity: 'High',
    iconName: 'ShieldAlert',
    color: 'amber',
  },
  {
    category: 'Harassment',
    description: 'Bullying, stalking, intimidation, or verbal/physical abuse',
    severity: 'High',
    iconName: 'UserX',
    color: 'purple',
  },
  {
    category: 'Accident',
    description: 'Vehicle collision, slip and fall, lab chemical spill',
    severity: 'Medium',
    iconName: 'AlertTriangle',
    color: 'yellow',
  },
  {
    category: 'Other',
    description: 'Other urgent safety concern requiring campus security',
    severity: 'Medium',
    iconName: 'HelpCircle',
    color: 'blue',
  },
];
