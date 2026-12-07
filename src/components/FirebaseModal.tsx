import React, { useState } from 'react';
import { Cloud, CheckCircle2, Copy, AlertCircle, X, Terminal, ExternalLink } from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebase';

export const FirebaseModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyEnvSnippet = () => {
    const snippet = `VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef`;
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-200 dark:border-rose-500/20">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">Firebase Connection Status</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">CampusShield Cloud & Local Architecture Guide</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Status badge */}
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              isFirebaseConfigured
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
            }`}
          >
            {isFirebaseConfigured ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-bold">
                {isFirebaseConfigured
                  ? 'Active Connection: Live Cloud Firestore & Auth Connected'
                  : 'Current Status: Dual-Mode Local Emulation Active'}
              </p>
              <p className="text-xs opacity-90 mt-1 leading-relaxed">
                {isFirebaseConfigured
                  ? 'All SOS incident reports, status transitions, and audit records are synchronizing in real time directly to Google Cloud Firestore.'
                  : 'The application is running with an in-browser real-time event bus with pre-seeded data so you can test immediately. Add your Firebase keys in .env to connect to your live Firebase project.'}
              </p>
            </div>
          </div>

          {/* Quick Setup Instructions */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-rose-500" />
              How to connect your free Firebase project (in 3 steps):
            </h4>
            <ol className="space-y-2.5 text-slate-700 dark:text-slate-300 list-decimal list-inside pl-1 text-xs leading-relaxed">
              <li>
                Visit the{' '}
                <a
                  href="https://console.firebase.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-rose-600 dark:text-rose-400 underline inline-flex items-center gap-1 font-semibold"
                >
                  Firebase Console <ExternalLink className="w-3 h-3" />
                </a>{' '}
                and create a free project (e.g. <span className="text-slate-900 dark:text-white font-mono">campus-shield-sos</span>).
              </li>
              <li>
                Enable <strong>Authentication</strong> (Email/Password provider) and <strong>Cloud Firestore</strong> (Test mode or production rules from <span className="text-slate-900 dark:text-white font-mono">firestore.rules</span>).
              </li>
              <li>
                Under <strong>Project Settings → General → Your apps</strong>, click Web (<strong>&lt;/&gt;</strong>) to get your SDK credentials.
              </li>
            </ol>
          </div>

          {/* Env snippet */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Paste into .env file:</span>
              <button
                onClick={copyEnvSnippet}
                className="text-xs flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-semibold transition"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Template'}
              </button>
            </div>
            <pre className="bg-slate-100 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 font-mono overflow-x-auto">
{`VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id`}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-semibold transition"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
