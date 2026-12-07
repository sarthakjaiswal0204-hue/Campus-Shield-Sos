import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  MapPin,
  Clock,
  HeartPulse,
  Flame,
  UserX,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  PhoneCall,
  History,
  ChevronDown,
  ChevronUp,
  AlertOctagon,
  Navigation,
} from 'lucide-react';
import type { Incident, IncidentCategory, GeoCoordinates } from '../types';
import {
  CAMPUS_LOCATIONS,
  INCIDENT_CATEGORIES,
} from '../types';
import {
  createEmergencyReport,
  subscribeToStudentIncidents,
} from '../services/incidentService';
import { IncidentHistoryTimeline } from '../components/IncidentHistoryTimeline';
import { CampusMap } from '../components/CampusMap';

export const StudentPortalPage: React.FC = () => {
  const { user } = useAuth();

  // Form State
  const [selectedCategory, setSelectedCategory] = useState<IncidentCategory>('Medical Emergency');
  const [selectedLocation, setSelectedLocation] = useState<string>(CAMPUS_LOCATIONS[0].label);
  const [customLocationDetail, setCustomLocationDetail] = useState('');
  const [coordinates, setCoordinates] = useState<GeoCoordinates>(CAMPUS_LOCATIONS[0].coordinates);
  const [description, setDescription] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationIncident, setConfirmationIncident] = useState<Incident | null>(null);

  // Student Incidents feed
  const [myIncidents, setMyIncidents] = useState<Incident[]>([]);
  const [loadingIncidents, setLoadingIncidents] = useState(true);
  const [expandedIncidentId, setExpandedIncidentId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    setLoadingIncidents(true);
    const unsubscribe = subscribeToStudentIncidents(
      user.uid,
      (incidents) => {
        setMyIncidents(incidents);
        setLoadingIncidents(false);
      },
      (error) => {
        console.error('Failed to load student incidents:', error);
        setLoadingIncidents(false);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  // When user selects a dropdown location, update coordinates
  const handleDropdownLocationChange = (label: string) => {
    setSelectedLocation(label);
    const matched = CAMPUS_LOCATIONS.find((l) => l.label === label);
    if (matched) {
      setCoordinates(matched.coordinates);
    }
  };

  // When user clicks the interactive map, update both label and coordinates
  const handleMapSelect = (label: string, coords: GeoCoordinates) => {
    setSelectedLocation(label);
    setCoordinates(coords);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setFormError(null);

    const fullLocation = customLocationDetail.trim()
      ? `${selectedLocation} - ${customLocationDetail.trim()}`
      : selectedLocation;

    if (!description.trim()) {
      setFormError('Please provide a brief description of the emergency.');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = await createEmergencyReport({
        category: selectedCategory,
        location: fullLocation,
        coordinates,
        description: description.trim(),
        reporter: user,
      });

      // Clear form and show confirmation modal
      setDescription('');
      setCustomLocationDetail('');
      setConfirmationIncident(created);
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit report. Please retry or call Campus Security.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryIcon = (category: IncidentCategory) => {
    switch (category) {
      case 'Medical Emergency':
        return <HeartPulse className="w-5 h-5 text-rose-500 dark:text-rose-400" />;
      case 'Fire':
        return <Flame className="w-5 h-5 text-orange-500 dark:text-orange-400" />;
      case 'Security Threat':
        return <ShieldAlert className="w-5 h-5 text-amber-500 dark:text-amber-400" />;
      case 'Harassment':
        return <UserX className="w-5 h-5 text-purple-500 dark:text-purple-400" />;
      case 'Accident':
        return <AlertTriangle className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />;
      default:
        return <HelpCircle className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30';
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-500/30';
      case 'Acknowledged':
        return 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30';
      case 'Reported':
      default:
        return 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-lg dark:shadow-2xl transition-colors">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              University Emergency Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome, {user?.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              In case of immediate threat or safety hazards, submit an SOS alert below.
              Our 24/7 Campus Security Control Room receives your report with high priority.
            </p>
          </div>

          {/* Quick hotline cards */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400">Security Hotline</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white font-mono">+1 (555) 991-CAMPUS</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Emergency Reporting Form (with Map) + My Incidents List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: SOS Form (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl transition-colors">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-600/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Report Emergency / Send SOS</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">Fill in critical details or pin the exact location on the campus map</p>
            </div>
          </div>

          {formError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Emergency Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                1. Select Emergency Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {INCIDENT_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.category;
                  return (
                    <button
                      type="button"
                      key={cat.category}
                      onClick={() => setSelectedCategory(cat.category)}
                      className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition group relative ${
                        isSelected
                          ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-500 shadow-md shadow-rose-500/10 dark:shadow-rose-950/50'
                          : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          {getCategoryIcon(cat.category)}
                        </div>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        )}
                      </div>
                      <div>
                        <div
                          className={`text-xs font-bold leading-tight ${
                            isSelected ? 'text-rose-700 dark:text-white' : 'text-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {cat.category}
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                          {cat.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Location with Leaflet Map */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  2. Campus Location & Interactive Map <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-rose-500" />
                  Tap pin or map to set exact spot
                </span>
              </div>

              {/* Integrated Leaflet Campus Map */}
              <CampusMap
                isSelectable={true}
                selectedCoordinates={coordinates}
                onSelectLocation={handleMapSelect}
                height="260px"
              />

              {/* Dropdown & Landmark details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Selected Campus Building / Zone
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <select
                      value={selectedLocation}
                      onChange={(e) => handleDropdownLocationChange(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-8 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition"
                    >
                      {CAMPUS_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.label}>
                          {loc.label} ({loc.zone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Specific Room / Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={customLocationDetail}
                    onChange={(e) => setCustomLocationDetail(e.target.value)}
                    placeholder="e.g. Room 302, Stairwell B, East Lawn"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">
                3. Situation Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, any injured individuals, weapons or hazards present..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition resize-none"
              />
            </div>

            {/* Submit SOS Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-red-500 text-white font-bold rounded-2xl transition shadow-xl shadow-rose-600/30 flex items-center justify-center gap-3 disabled:opacity-50 text-sm animate-emergency-glow"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>TRANSMITTING SOS DISPATCH...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-5 h-5" />
                  <span>TRANSMIT EMERGENCY SOS DISPATCH</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Previously Submitted Incidents (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl transition-colors">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">My Submitted Reports</h3>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold">
                {myIncidents.length} total
              </span>
            </div>

            {loadingIncidents ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-400 text-xs">
                <div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                <span>Syncing live reports from database...</span>
              </div>
            ) : myIncidents.length === 0 ? (
              <div className="py-12 text-center text-slate-600 dark:text-slate-400 space-y-2">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-300">No emergency reports submitted</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                  When you report an emergency, your submission and real-time status updates will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {myIncidents.map((incident) => {
                  const isExpanded = expandedIncidentId === incident.id;
                  return (
                    <div
                      key={incident.id}
                      className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 transition hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                            {incident.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeClass(
                              incident.status
                            )}`}
                          >
                            {incident.status}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(incident.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      {/* Title & Location */}
                      <div className="font-semibold text-slate-900 dark:text-white text-xs mb-1 flex items-center gap-1.5">
                        {getCategoryIcon(incident.category)}
                        <span>{incident.category}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-2">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{incident.location}</span>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 mb-3 leading-relaxed">
                        {incident.description}
                      </p>

                      {/* Response Note (if security added one) */}
                      {incident.responseNote && (
                        <div className="mb-3 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/20 text-xs">
                          <div className="font-bold text-blue-700 dark:text-blue-300 text-[10px] uppercase tracking-wider mb-0.5">
                            Security Response Note:
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 text-[11px] italic">
                            "{incident.responseNote}"
                          </div>
                        </div>
                      )}

                      {/* Expand / View History Toggle */}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedIncidentId(isExpanded ? null : incident.id)
                        }
                        className="w-full pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
                      >
                        <span>Status Audit Timeline</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Timeline Dropdown */}
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                          <IncidentHistoryTimeline incidentId={incident.id} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal upon Successful Submission */}
      {confirmationIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/40 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 transition-colors">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">Emergency Alert Dispatched!</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Your report and campus coordinates have been logged and instantly pushed to the Campus Security Command Dashboard.
              </p>
            </div>

            {/* Receipt Card */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2.5">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Incident Tracking ID:</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-sm">
                  {confirmationIncident.id}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Category:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{confirmationIncident.category}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Location:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                  {confirmationIncident.location}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Time Logged:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {new Date(confirmationIncident.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Current Status:</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-bold uppercase text-[10px]">
                  {confirmationIncident.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setConfirmationIncident(null)}
              className="w-full py-3 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition shadow-md"
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
