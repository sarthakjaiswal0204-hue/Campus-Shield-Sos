import React, { useEffect, useState } from 'react';
import type { IncidentHistoryItem } from '../types';
import { subscribeToIncidentHistory } from '../services/incidentService';
import {
  Clock,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  MessageSquare,
} from 'lucide-react';

interface TimelineProps {
  incidentId: string;
}

export const IncidentHistoryTimeline: React.FC<TimelineProps> = ({ incidentId }) => {
  const [history, setHistory] = useState<IncidentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToIncidentHistory(incidentId, (items) => {
      setHistory(items);
      setLoading(false);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [incidentId]);

  if (loading) {
    return (
      <div className="py-4 flex items-center justify-center text-slate-500 dark:text-slate-400 gap-2 text-xs">
        <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
        <span>Loading incident audit trail...</span>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="py-4 text-center text-slate-500 dark:text-slate-400 text-xs">
        No status transitions recorded yet.
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />;
      case 'In Progress':
        return <ShieldCheck className="w-4 h-4 text-blue-500 dark:text-blue-400" />;
      case 'Acknowledged':
        return <UserCheck className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />;
      case 'Reported':
      default:
        return <AlertCircle className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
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
    <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
      {history.map((item, index) => (
        <div key={item.id || index} className="relative flex items-start gap-4 text-xs">
          {/* Node Icon */}
          <div className="relative z-10 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
            {getStatusIcon(item.newStatus)}
          </div>

          {/* Card */}
          <div className="flex-1 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-sm transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{item.action}</span>
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(
                    item.newStatus
                  )}`}
                >
                  {item.newStatus}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3" />
                {new Date(item.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>

            <div className="text-slate-600 dark:text-slate-400 text-[11px] mb-1">
              By <span className="text-slate-900 dark:text-slate-200 font-medium">{item.actorName}</span>{' '}
              <span className="text-slate-500 dark:text-slate-400 capitalize">({item.actorRole})</span>
            </div>

            {item.note && (
              <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 flex items-start gap-1.5 bg-white dark:bg-slate-950/40 p-2 rounded-lg border border-slate-100 dark:border-transparent">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="italic leading-relaxed">{item.note}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
