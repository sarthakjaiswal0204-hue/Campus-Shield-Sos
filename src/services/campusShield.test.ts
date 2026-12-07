import { describe, it, expect, beforeEach } from 'vitest';
import {
  loginUser,
  registerStudent,
  logoutUser,
  getUserProfile,
} from './authService';
import {
  createEmergencyReport,
  updateIncidentStatus,
  subscribeToStudentIncidents,
  subscribeToAllIncidents,
  subscribeToIncidentHistory,
} from './incidentService';
import type { Incident, IncidentHistoryItem, UserProfile } from '../types';
import { DEFAULT_USERS, DEFAULT_INCIDENTS, DEFAULT_HISTORY } from './mockStorage';

// In-memory localStorage mock for node/vitest environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('CampusShield System Test Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('campusshield_users', JSON.stringify(DEFAULT_USERS));
    localStorage.setItem('campusshield_incidents', JSON.stringify(DEFAULT_INCIDENTS));
    localStorage.setItem('campusshield_history', JSON.stringify(DEFAULT_HISTORY));
  });

  describe('1. Authentication and RBAC Verification', () => {
    it('authenticates a student and resolves student role', async () => {
      const student = await loginUser('student@campus.edu', 'student123');
      expect(student).toBeDefined();
      expect(student.role).toBe('student');
      expect(student.email).toBe('student@campus.edu');
    });

    it('authenticates a security officer and resolves security role', async () => {
      const security = await loginUser('security@campus.edu', 'security123');
      expect(security).toBeDefined();
      expect(security.role).toBe('security');
    });

    it('rejects invalid passwords with a clear error', async () => {
      await expect(loginUser('student@campus.edu', 'wrong_pass')).rejects.toThrow(
        'Invalid email or password.'
      );
    });

    it('enforces role lockdown: new registrants can only receive student role', async () => {
      const newUser = await registerStudent(
        'jane.doe@campus.edu',
        'password123',
        'Jane Doe',
        'CS-2025-101',
        '+15551234'
      );
      expect(newUser.role).toBe('student');
      expect(newUser.email).toBe('jane.doe@campus.edu');

      // Verify persisted profile in storage
      const fetched = await getUserProfile(newUser.uid);
      expect(fetched?.role).toBe('student');
    });

    it('clears session upon user logout', async () => {
      await loginUser('student@campus.edu', 'student123');
      await logoutUser();
      const session = localStorage.getItem('campusshield_session');
      expect(session).toBeNull();
    });
  });

  describe('2. Emergency Reporting Validation & Persistence', () => {
    it('rejects report submissions with missing required fields', async () => {
      const student: UserProfile = {
        uid: 'test-student-1',
        name: 'Test Student',
        email: 'test@campus.edu',
        role: 'student',
      };

      await expect(
        createEmergencyReport({
          category: 'Medical Emergency',
          location: '',
          description: '',
          reporter: student,
        })
      ).rejects.toThrow('Please fill out all required fields.');
    });

    it('successfully submits an emergency report and creates an initial history record', async () => {
      const student: UserProfile = {
        uid: 'demo-student-001',
        name: 'Alex Rivera',
        email: 'student@campus.edu',
        role: 'student',
      };

      const created = await createEmergencyReport({
        category: 'Fire',
        location: 'Chemistry Lab B, Room 204',
        description: 'Chemical container caught fire on burner. Lab evacuated.',
        reporter: student,
      });

      expect(created.id).toMatch(/^INC-\d{4}-\d{4}$/);
      expect(created.status).toBe('Reported');
      expect(created.priority).toBe('Critical');
      expect(created.reporterUid).toBe(student.uid);

      // Verify initial audit log created for this incident
      let recordedHistory: IncidentHistoryItem[] = [];
      const unsub = subscribeToIncidentHistory(created.id, (hist) => {
        recordedHistory = hist;
      });
      unsub();

      expect(recordedHistory.length).toBeGreaterThanOrEqual(1);
      expect(recordedHistory[0].newStatus).toBe('Reported');
      expect(recordedHistory[0].actorRole).toBe('student');
    });

    it('attaches verified real campus coordinates when provided and avoids inventing GPS', async () => {
      const student: UserProfile = {
        uid: 'demo-student-001',
        name: 'Alex Rivera',
        email: 'student@campus.edu',
        role: 'student',
      };

      const realCoords = { lat: 37.4285, lng: -122.1685 };
      const reportWithCoords = await createEmergencyReport({
        category: 'Medical Emergency',
        location: 'Central Library',
        coordinates: realCoords,
        description: 'Student needing first aid on 2nd floor.',
        reporter: student,
      });

      expect(reportWithCoords.coordinates).toEqual(realCoords);

      const reportWithoutCoords = await createEmergencyReport({
        category: 'Other',
        location: 'Off-campus Perimeter Fence',
        description: 'Damaged chainlink fence.',
        reporter: student,
      });

      // No fake GPS invented when not provided
      expect(reportWithoutCoords.coordinates).toBeUndefined();
    });
  });

  describe('3. Security Status Progression & Authorization Rules', () => {
    it('prevents students from modifying incident status (RBAC enforcement)', async () => {
      const student: UserProfile = {
        uid: 'demo-student-001',
        name: 'Alex Rivera',
        email: 'student@campus.edu',
        role: 'student',
      };

      await expect(
        updateIncidentStatus('INC-2026-002', 'Resolved', student, 'Attempted student bypass')
      ).rejects.toThrow('Access denied: Only authorized security staff can update incident status.');
    });

    it('allows security personnel to advance status and records audit history with response notes', async () => {
      const security: UserProfile = {
        uid: 'demo-security-001',
        name: 'Officer Marcus Vance',
        email: 'security@campus.edu',
        role: 'security',
      };

      await updateIncidentStatus(
        'INC-2026-002',
        'Acknowledged',
        security,
        'Patrol unit 4 dispatched to parking lot'
      );

      // Verify incident status updated
      let allIncidents: Incident[] = [];
      const unsub = subscribeToAllIncidents((incidents) => {
        allIncidents = incidents;
      });
      unsub();

      const updated = allIncidents.find((i) => i.id === 'INC-2026-002');
      expect(updated?.status).toBe('Acknowledged');
      expect(updated?.assignedTo).toBe('Officer Marcus Vance');
      expect(updated?.responseNote).toBe('Patrol unit 4 dispatched to parking lot');

      // Verify audit history was appended
      let incidentHistory: IncidentHistoryItem[] = [];
      const unsubHist = subscribeToIncidentHistory('INC-2026-002', (items) => {
        incidentHistory = items;
      });
      unsubHist();

      const latestAction = incidentHistory[incidentHistory.length - 1];
      expect(latestAction.newStatus).toBe('Acknowledged');
      expect(latestAction.actorName).toBe('Officer Marcus Vance');
      expect(latestAction.note).toBe('Patrol unit 4 dispatched to parking lot');
    });

    it('transitions incident to Resolved and records resolved timestamp', async () => {
      const security: UserProfile = {
        uid: 'demo-security-001',
        name: 'Officer Marcus Vance',
        email: 'security@campus.edu',
        role: 'security',
      };

      await updateIncidentStatus('INC-2026-002', 'Resolved', security, 'Perimeter secured.');

      let allIncidents: Incident[] = [];
      const unsub = subscribeToAllIncidents((incidents) => {
        allIncidents = incidents;
      });
      unsub();

      const resolved = allIncidents.find((i) => i.id === 'INC-2026-002');
      expect(resolved?.status).toBe('Resolved');
      expect(resolved?.resolvedAt).toBeDefined();
    });
  });

  describe('4. Real-time Subscription Scoping & Privacy', () => {
    it('scopes student subscription strictly to incidents reported by that student', () => {
      let studentIncidents: Incident[] = [];
      const unsub = subscribeToStudentIncidents('demo-student-001', (items) => {
        studentIncidents = items;
      });
      unsub();

      // Student 001 submitted INC-001 and INC-003, but not INC-002 (Sarah Jenkins)
      expect(studentIncidents.every((inc) => inc.reporterUid === 'demo-student-001')).toBe(true);
      expect(studentIncidents.some((inc) => inc.id === 'INC-2026-002')).toBe(false);
    });

    it('security subscription receives all campus incidents', () => {
      let allIncidents: Incident[] = [];
      const unsub = subscribeToAllIncidents((items) => {
        allIncidents = items;
      });
      unsub();

      expect(allIncidents.length).toBeGreaterThanOrEqual(3);
      expect(allIncidents.some((inc) => inc.id === 'INC-2026-001')).toBe(true);
      expect(allIncidents.some((inc) => inc.id === 'INC-2026-002')).toBe(true);
    });
  });
});
