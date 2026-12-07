import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  History,
  Search,
  Filter,
  ArrowLeft,
  Clock,
  MapPin,
  HeartPulse,
  Flame,
  ShieldAlert,
  UserX,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Incident, IncidentCategory, IncidentStatus } from '../types';
import { subscribeToStudentIncidents } from '../services/incidentService';
import { IncidentHistoryTimeline } from '../components/IncidentHistoryTimeline';

export const StudentHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsubscribe = subscribeToStudentIncidents(
      user.uid,
      (items) => {
        setIncidents(items);
        setLoading(false);
      },
      () => setLoading(false)
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || inc.status.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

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
        return 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30';
      case 'In Progress':
        return 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-500/30';
      case 'Acknowledged':
        return 'bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/30';
      case 'Reported':
      default:
        return 'bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/student"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to SOS Dispatcher
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-rose-600 dark:text-rose-500" />
            My Incident History & Audit Records
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time tracking of emergencies submitted from your student account ({user?.studentId || user?.email})
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 shadow-md transition-colors">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by incident ID, category, or location..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="Reported">Reported</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-16 text-center text-slate-500 dark:text-slate-400 text-xs">
          <div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          Syncing incident records...
        </div>
      ) : filteredIncidents.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 text-xs shadow-sm">
          No matching incident records found.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIncidents.map((incident) => (
            <div
              key={incident.id}
              className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md space-y-4 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-rose-600 dark:text-rose-400">
                    {incident.id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(
                      incident.status
                    )}`}
                  >
                    {incident.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(incident.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] mb-1">Emergency Category</div>
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    {getCategoryIcon(incident.category)}
                    {incident.category}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] mb-1">Location</div>
                  <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {incident.location}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-slate-500 dark:text-slate-400 text-[11px] mb-1">Report Description</div>
                <p className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 leading-relaxed">
                  {incident.description}
                </p>
              </div>

              {incident.responseNote && (
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/20 p-3 rounded-xl text-xs text-blue-900 dark:text-blue-200">
                  <span className="font-bold uppercase tracking-wider text-[10px] block mb-0.5">
                    Security Response Note ({incident.assignedTo || 'Command Unit'}):
                  </span>
                  {incident.responseNote}
                </div>
              )}

              {/* Status Audit Trail */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Chronological Status History
                </div>
                <IncidentHistoryTimeline incidentId={incident.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
