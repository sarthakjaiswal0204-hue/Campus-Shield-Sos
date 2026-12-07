import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Radio,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  User,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  Flame,
  UserX,
  HelpCircle,
  FileCheck,
  ChevronRight,
  RefreshCw,
  Bell,
  Volume2,
  VolumeX,
  ShieldCheck,
  Map as MapIcon,
} from 'lucide-react';
import type { Incident, IncidentCategory, IncidentStatus } from '../types';
import {
  subscribeToAllIncidents,
  updateIncidentStatus,
} from '../services/incidentService';
import { IncidentHistoryTimeline } from '../components/IncidentHistoryTimeline';
import { CampusMap } from '../components/CampusMap';

export const SecurityDashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Action / Status Update state
  const [responseNote, setResponseNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Audio / Visual Alert State
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [newIncidentAlert, setNewIncidentAlert] = useState(false);
  const [prevCount, setPrevCount] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToAllIncidents(
      (items) => {
        // Detect if a new incident came in while dashboard is open
        if (prevCount !== null && items.length > prevCount) {
          setNewIncidentAlert(true);
          setTimeout(() => setNewIncidentAlert(false), 5000);
        }
        setPrevCount(items.length);
        setIncidents(items);
        setLoading(false);

        // Keep selected incident synchronized with real-time data
        if (selectedIncident) {
          const updated = items.find((i) => i.id === selectedIncident.id);
          if (updated) setSelectedIncident(updated);
        } else if (items.length > 0) {
          setSelectedIncident(items[0]);
        }
      },
      (error) => {
        console.error('Failed to subscribe to all incidents:', error);
        setLoading(false);
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [prevCount, selectedIncident?.id]);

  // Statistics calculation
  const totalCount = incidents.length;
  const reportedCount = incidents.filter((i) => i.status === 'Reported').length;
  const inProgressCount = incidents.filter((i) => i.status === 'In Progress' || i.status === 'Acknowledged').length;
  const resolvedCount = incidents.filter((i) => i.status === 'Resolved').length;

  // Filter incidents list
  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.reporterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || inc.status.toUpperCase() === statusFilter.toUpperCase();

    const matchesCategory =
      categoryFilter === 'ALL' || inc.category.toUpperCase() === categoryFilter.toUpperCase();

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleStatusUpdate = async (newStatus: IncidentStatus) => {
    if (!selectedIncident || !user) return;

    setUpdatingStatus(true);
    setActionSuccess(null);
    setActionError(null);

    try {
      await updateIncidentStatus(
        selectedIncident.id,
        newStatus,
        user,
        responseNote.trim() || undefined
      );

      setActionSuccess(`Status transitioned to "${newStatus}" successfully.`);
      setResponseNote('');
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getCategoryIcon = (category: IncidentCategory) => {
    switch (category) {
      case 'Medical Emergency':
        return <HeartPulse className="w-4 h-4 text-rose-500 dark:text-rose-400" />;
      case 'Fire':
        return <Flame className="w-4 h-4 text-orange-500 dark:text-orange-400" />;
      case 'Security Threat':
        return <ShieldAlert className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'Harassment':
        return <UserX className="w-4 h-4 text-purple-500 dark:text-purple-400" />;
      case 'Accident':
        return <AlertTriangle className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />;
      default:
        return <HelpCircle className="w-4 h-4 text-blue-500 dark:text-blue-400" />;
    }
  };

  const getStatusBadge = (status: IncidentStatus) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30';
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-500/30';
      case 'Acknowledged':
        return 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30';
      case 'Reported':
      default:
        return 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30 animate-pulse';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/40';
      case 'High':
        return 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-500/40';
      case 'Medium':
        return 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-500/30';
      default:
        return 'bg-slate-100 dark:bg-slate-700/40 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header & Alert Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs uppercase font-mono tracking-widest text-emerald-600 dark:text-emerald-400 font-bold">
              Command Feed: Active Real-Time Listener
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2 mt-1">
            <Radio className="w-7 h-7 text-rose-600 dark:text-rose-500" />
            Campus Security Command Center
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Authorized Personnel: <span className="font-semibold text-slate-900 dark:text-white">{user?.name}</span> ({user?.role?.toUpperCase()})
          </p>
        </div>

        {/* Live sound and status control */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
              audioEnabled
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioEnabled ? 'Audible Dispatch ON' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* New Incident Flash Alert */}
      {newIncidentAlert && (
        <div className="p-4 rounded-2xl bg-rose-600 text-white flex items-center justify-between shadow-2xl animate-bounce">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 animate-spin" />
            <div>
              <div className="font-bold text-sm">NEW INCOMING EMERGENCY REPORT DETECTED!</div>
              <div className="text-xs opacity-90">Live listener automatically inserted the new incident into the feed and map.</div>
            </div>
          </div>
          <button
            onClick={() => setNewIncidentAlert(false)}
            className="px-3 py-1 bg-black/30 hover:bg-black/50 rounded-lg text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Incidents */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-md dark:shadow-lg transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Total Recorded
            </span>
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">{totalCount}</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">All time campus incidents</div>
        </div>

        {/* New / Reported */}
        <div
          className={`border rounded-2xl p-5 shadow-md dark:shadow-lg transition ${
            reportedCount > 0
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-500/50'
              : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              New / Needs Action
            </span>
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-600 dark:text-rose-400 font-mono flex items-center gap-2">
            {reportedCount}
            {reportedCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            )}
          </div>
          <div className="text-[11px] text-rose-700 dark:text-rose-300/80 mt-1">Pending security acknowledgment</div>
        </div>

        {/* In Progress */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-md dark:shadow-lg transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Units In Progress
            </span>
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">{inProgressCount}</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">Responders actively on scene</div>
        </div>

        {/* Resolved */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-md dark:shadow-lg transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Resolved Cases
            </span>
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">{resolvedCount}</div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">Cases closed and secured</div>
        </div>
      </div>

      {/* Live Campus Map Row */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl transition-colors">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
              <MapIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-base">Campus Tactical Incident Map</h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">OpenStreetMap live spatial view of reported incidents and buildings</p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono">
            {incidents.filter((i) => i.status !== 'Resolved').length} Active Pins
          </span>
        </div>

        <CampusMap
          incidents={incidents}
          selectedIncident={selectedIncident}
          onSelectIncident={(inc) => setSelectedIncident(inc)}
          height="320px"
        />
      </div>

      {/* Main Two-Column Layout: Incident Queue (5 cols) + Detail & Action Panel (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Incidents Stream */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl transition-colors space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-900 dark:text-white text-base">Incident Stream</h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono font-bold">
                {filteredIncidents.length}
              </span>
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 font-mono">
              <RefreshCw className="w-3 h-3 animate-spin text-rose-500" />
              Live Sync
            </div>
          </div>

          {/* Search & Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ID, reporter, description..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
              >
                <option value="ALL">All Categories</option>
                <option value="Medical Emergency">Medical</option>
                <option value="Fire">Fire</option>
                <option value="Security Threat">Security Threat</option>
                <option value="Harassment">Harassment</option>
                <option value="Accident">Accident</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Incidents List */}
          {loading ? (
            <div className="py-16 text-center text-slate-600 dark:text-slate-400 text-xs">
              <div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Streaming incidents from Firestore...
            </div>
          ) : filteredIncidents.length === 0 ? (
            <div className="py-16 text-center text-slate-600 dark:text-slate-400 text-xs">
              No matching incidents found in command database.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredIncidents.map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <button
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition flex flex-col gap-2 group relative ${
                      isSelected
                        ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-400 dark:border-rose-500 shadow-md shadow-rose-500/10 dark:shadow-rose-950/40'
                        : 'bg-slate-50 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    {/* Top line */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                          {inc.id}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(
                            inc.status
                          )}`}
                        >
                          {inc.status}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded border text-[9px] font-semibold uppercase ${getPriorityBadge(
                            inc.priority
                          )}`}
                        >
                          {inc.priority}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                        {new Date(inc.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {/* Category & Location */}
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      {getCategoryIcon(inc.category)}
                      <span>{inc.category}</span>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{inc.location}</span>
                    </div>

                    {/* Reporter info */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                      <span className="truncate">By: {inc.reporterName}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Detailed Incident View & Action Console */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl transition-colors space-y-6">
          {selectedIncident ? (
            <>
              {/* Incident Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xl font-black text-rose-600 dark:text-rose-500">
                      {selectedIncident.id}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${getStatusBadge(
                        selectedIncident.status
                      )}`}
                    >
                      {selectedIncident.status}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${getPriorityBadge(
                        selectedIncident.priority
                      )}`}
                    >
                      Priority: {selectedIncident.priority}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {getCategoryIcon(selectedIncident.category)}
                    {selectedIncident.category}
                  </h3>
                </div>

                <div className="text-right text-xs text-slate-600 dark:text-slate-400 font-mono">
                  <div>Logged: {new Date(selectedIncident.createdAt).toLocaleString()}</div>
                  {selectedIncident.assignedTo && (
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                      Officer on duty: {selectedIncident.assignedTo}
                    </div>
                  )}
                </div>
              </div>

              {/* Status Feedback alerts */}
              {actionSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
              )}
              {actionError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Reporter Profile & Location Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 tracking-wider">
                    Student Reporter Information
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-900 dark:text-white font-semibold">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedIncident.reporterName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-mono">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{selectedIncident.reporterEmail}</span>
                  </div>
                  {selectedIncident.reporterPhone && (
                    <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-mono">
                      <Phone className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{selectedIncident.reporterPhone}</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 tracking-wider">
                    Location & Campus Zone
                  </span>
                  <div className="flex items-start gap-2 text-xs text-slate-900 dark:text-white font-medium">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span className="leading-snug">{selectedIncident.location}</span>
                  </div>
                  {selectedIncident.coordinates && (
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 font-mono pt-1">
                      GPS: {selectedIncident.coordinates.lat.toFixed(4)}° N, {selectedIncident.coordinates.lng.toFixed(4)}° W
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="text-[11px] uppercase font-bold text-slate-600 dark:text-slate-400 tracking-wider">
                  Incident Description
                </span>
                <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                  {selectedIncident.description}
                </div>
              </div>

              {/* Security Action & Response Note Controls */}
              <div className="bg-slate-50 dark:bg-slate-950/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold text-rose-600 dark:text-rose-400 tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Security Response Console
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">Updates sync in real-time</span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Security Response / Resolution Note:
                  </label>
                  <input
                    type="text"
                    value={responseNote}
                    onChange={(e) => setResponseNote(e.target.value)}
                    placeholder="e.g. Patrol Unit 2 deployed; paramedic on scene; area cordoned off..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
                  />
                </div>

                {/* Transition Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={updatingStatus || selectedIncident.status === 'Acknowledged'}
                    onClick={() => handleStatusUpdate('Acknowledged')}
                    className="px-3 py-2.5 bg-indigo-50 dark:bg-indigo-600/30 hover:bg-indigo-100 dark:hover:bg-indigo-600/50 border border-indigo-300 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <span>1. Acknowledge</span>
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus || selectedIncident.status === 'In Progress'}
                    onClick={() => handleStatusUpdate('In Progress')}
                    className="px-3 py-2.5 bg-blue-50 dark:bg-blue-600/30 hover:bg-blue-100 dark:hover:bg-blue-600/50 border border-blue-300 dark:border-blue-500/40 text-blue-700 dark:text-blue-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <span>2. Mark In Progress</span>
                  </button>

                  <button
                    type="button"
                    disabled={updatingStatus || selectedIncident.status === 'Resolved'}
                    onClick={() => handleStatusUpdate('Resolved')}
                    className="px-3 py-2.5 bg-emerald-50 dark:bg-emerald-600/30 hover:bg-emerald-100 dark:hover:bg-emerald-600/50 border border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>3. Mark Resolved</span>
                  </button>
                </div>
              </div>

              {/* Status Audit History Timeline */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-bold text-slate-700 dark:text-slate-400 tracking-wider">
                    Incident Audit Trail & History Log
                  </span>
                  <span className="text-[10px] text-slate-600 dark:text-slate-400">Immutable Audit Trail</span>
                </div>
                <IncidentHistoryTimeline incidentId={selectedIncident.id} />
              </div>
            </>
          ) : (
            <div className="py-24 text-center text-slate-600 dark:text-slate-400 space-y-2">
              <ShieldAlert className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-300">No incident selected</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Choose an incident from the left stream or map to inspect details, dispatch units, or update status.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
