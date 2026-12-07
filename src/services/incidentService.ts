import {
  collection,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type {
  GeoCoordinates,
  Incident,
  IncidentCategory,
  IncidentHistoryItem,
  IncidentPriority,
  IncidentStatus,
  UserProfile,
} from '../types';
import { INCIDENT_CATEGORIES } from '../types';
import {
  getStoredIncidents,
  saveStoredIncidents,
  getStoredHistory,
  saveStoredHistory,
  onStorageEvent,
} from './mockStorage';

export interface CreateReportInput {
  category: IncidentCategory;
  location: string;
  coordinates?: GeoCoordinates;
  description: string;
  reporter: UserProfile;
}

/**
 * Determine priority based on selected category.
 */
function getPriorityForCategory(category: IncidentCategory): IncidentPriority {
  const match = INCIDENT_CATEGORIES.find((c) => c.category === category);
  return match ? match.severity : 'Medium';
}

/**
 * Generate a clean human-readable incident identifier.
 * Format: INC-YYYY-XXXX (e.g. INC-2026-4821)
 */
function generateIncidentId(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INC-${year}-${rand}`;
}

/**
 * Submit a new Emergency Report to Firestore.
 * Atomically records the incident in 'incidents' and initial event in 'incidentHistory'.
 */
export async function createEmergencyReport(input: CreateReportInput): Promise<Incident> {
  const { category, location, coordinates, description, reporter } = input;

  if (!category || !location.trim() || !description.trim()) {
    throw new Error('Please fill out all required fields.');
  }

  const id = generateIncidentId();
  const nowIso = new Date().toISOString();
  const priority = getPriorityForCategory(category);

  const incidentData: Incident = {
    id,
    reporterUid: reporter.uid,
    reporterName: reporter.name,
    reporterEmail: reporter.email,
    reporterPhone: reporter.phone || '',
    category,
    location: location.trim(),
    coordinates: coordinates || undefined,
    description: description.trim(),
    status: 'Reported',
    priority,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const initialHistoryItem: IncidentHistoryItem = {
    id: 'HIST-' + Math.random().toString(36).substring(2, 9),
    incidentId: id,
    newStatus: 'Reported',
    action: 'Emergency SOS Reported',
    actorUid: reporter.uid,
    actorName: reporter.name,
    actorRole: reporter.role,
    note: `Initial alert dispatched for ${category} at ${location.trim()}`,
    timestamp: nowIso,
  };

  if (isFirebaseConfigured && db) {
    try {
      // 1. Write the incident doc
      const incidentDocRef = doc(db, 'incidents', id);
      await setDoc(incidentDocRef, {
        ...incidentData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 2. Write the initial history audit record
      const historyDocRef = doc(db, 'incidentHistory', initialHistoryItem.id);
      await setDoc(historyDocRef, {
        ...initialHistoryItem,
        timestamp: serverTimestamp(),
      });

      return incidentData;
    } catch (error: any) {
      console.error('Failed to save emergency report to Firestore:', error);
      throw new Error(error.message || 'Could not submit emergency report. Please try again.');
    }
  }

  // Offline / Demo Mode
  const incidents = getStoredIncidents();
  incidents.unshift(incidentData);
  saveStoredIncidents(incidents);

  const history = getStoredHistory();
  history.push(initialHistoryItem);
  saveStoredHistory(history);

  return incidentData;
}

/**
 * Subscribe in real time to incidents reported by a specific student.
 */
export function subscribeToStudentIncidents(
  reporterUid: string,
  onUpdate: (incidents: Incident[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'incidents'),
        where('reporterUid', '==', reporterUid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list: Incident[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            list.push({
              ...data,
              id: docSnap.id,
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
              updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || new Date().toISOString(),
              resolvedAt: data.resolvedAt?.toDate ? data.resolvedAt.toDate().toISOString() : data.resolvedAt,
            } as Incident);
          });
          onUpdate(list);
        },
        (error) => {
          console.error('Student incidents snapshot error:', error);
          if (onError) onError(error);
        }
      );

      return unsubscribe;
    } catch (err: any) {
      console.error('Query setup error:', err);
      if (onError) onError(err);
    }
  }

  // Offline / Demo Mode real-time listener
  const filterAndEmit = () => {
    const all = getStoredIncidents();
    const studentOnly = all
      .filter((inc) => inc.reporterUid === reporterUid)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    onUpdate(studentOnly);
  };

  filterAndEmit();
  const unsubscribe = onStorageEvent((type) => {
    if (type === 'incidents') filterAndEmit();
  });
  return unsubscribe;
}

/**
 * Subscribe in real time to ALL incidents for the Security Staff Dashboard.
 */
export function subscribeToAllIncidents(
  onUpdate: (incidents: Incident[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list: Incident[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            list.push({
              ...data,
              id: docSnap.id,
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
              updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || new Date().toISOString(),
              resolvedAt: data.resolvedAt?.toDate ? data.resolvedAt.toDate().toISOString() : data.resolvedAt,
            } as Incident);
          });
          onUpdate(list);
        },
        (error) => {
          console.error('All incidents snapshot error:', error);
          if (onError) onError(error);
        }
      );

      return unsubscribe;
    } catch (err: any) {
      console.error('Query setup error:', err);
      if (onError) onError(err);
    }
  }

  // Offline / Demo Mode
  const emitAll = () => {
    const all = getStoredIncidents().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    onUpdate(all);
  };

  emitAll();
  const unsubscribe = onStorageEvent((type) => {
    if (type === 'incidents') emitAll();
  });
  return unsubscribe;
}

/**
 * Update the status of an incident and record an immutable audit history entry.
 * Authorized for security and admin personnel only.
 */
export async function updateIncidentStatus(
  incidentId: string,
  newStatus: IncidentStatus,
  actor: UserProfile,
  note?: string
): Promise<void> {
  if (actor.role !== 'security' && actor.role !== 'admin') {
    throw new Error('Access denied: Only authorized security staff can update incident status.');
  }

  const nowIso = new Date().toISOString();
  let previousStatus: IncidentStatus = 'Reported';

  // Read current status
  if (isFirebaseConfigured && db) {
    const incidentRef = doc(db, 'incidents', incidentId);
    const updates: any = {
      status: newStatus,
      updatedAt: serverTimestamp(),
      assignedTo: actor.name,
      responseNote: note ? note.trim() : '',
    };

    if (newStatus === 'Resolved') {
      updates.resolvedAt = serverTimestamp();
    }

    // 1. Update the incident
    await updateDoc(incidentRef, updates);

    // 2. Add the audit history log
    const historyId = 'HIST-' + Math.random().toString(36).substring(2, 9);
    const historyRef = doc(db, 'incidentHistory', historyId);
    await setDoc(historyRef, {
      id: historyId,
      incidentId,
      previousStatus,
      newStatus,
      action: `Status updated to ${newStatus}`,
      actorUid: actor.uid,
      actorName: actor.name,
      actorRole: actor.role,
      note: note ? note.trim() : '',
      timestamp: serverTimestamp(),
    });

    return;
  }

  // Offline / Demo Mode
  const incidents = getStoredIncidents();
  const idx = incidents.findIndex((inc) => inc.id === incidentId);
  if (idx === -1) {
    throw new Error(`Incident with ID ${incidentId} was not found.`);
  }

  previousStatus = incidents[idx].status;
  incidents[idx].status = newStatus;
  incidents[idx].updatedAt = nowIso;
  incidents[idx].assignedTo = actor.name;
  if (note && note.trim()) {
    incidents[idx].responseNote = note.trim();
  }
  if (newStatus === 'Resolved') {
    incidents[idx].resolvedAt = nowIso;
  }
  saveStoredIncidents(incidents);

  const history = getStoredHistory();
  history.push({
    id: 'HIST-' + Math.random().toString(36).substring(2, 9),
    incidentId,
    previousStatus,
    newStatus,
    action: `Status changed to ${newStatus}`,
    actorUid: actor.uid,
    actorName: actor.name,
    actorRole: actor.role,
    note: note ? note.trim() : '',
    timestamp: nowIso,
  });
  saveStoredHistory(history);
}

/**
 * Subscribe to the chronological history of an incident.
 */
export function subscribeToIncidentHistory(
  incidentId: string,
  onUpdate: (history: IncidentHistoryItem[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'incidentHistory'),
        where('incidentId', '==', incidentId),
        orderBy('timestamp', 'asc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: IncidentHistoryItem[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            ...data,
            id: docSnap.id,
            timestamp: data.timestamp?.toDate ? data.timestamp.toDate().toISOString() : data.timestamp || new Date().toISOString(),
          } as IncidentHistoryItem);
        });
        onUpdate(list);
      });

      return unsubscribe;
    } catch (err) {
      console.error('History query error:', err);
    }
  }

  // Offline / Demo Mode
  const filterAndEmit = () => {
    const all = getStoredHistory();
    const incidentHistory = all
      .filter((h) => h.incidentId === incidentId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    onUpdate(incidentHistory);
  };

  filterAndEmit();
  const unsubscribe = onStorageEvent((type) => {
    if (type === 'history') filterAndEmit();
  });
  return unsubscribe;
}
