import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { StudentPortalPage } from './pages/StudentPortalPage';
import { StudentHistoryPage } from './pages/StudentHistoryPage';
import { SecurityDashboardPage } from './pages/SecurityDashboardPage';

/**
 * Smart Index redirector based on current user role.
 */
const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Initializing CampusShield...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'security' || user.role === 'admin') {
    return <Navigate to="/security" replace />;
  }

  return <Navigate to="/student" replace />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white transition-colors duration-200">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Root route redirects based on role */}
                <Route path="/" element={<RootRedirect />} />

                {/* Login & Registration page */}
                <Route path="/login" element={<LoginPage />} />

                {/* Student Portal & Emergency SOS Form */}
                <Route
                  path="/student"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'security', 'admin']}>
                      <StudentPortalPage />
                    </ProtectedRoute>
                  }
                />

                {/* Student Incident History */}
                <Route
                  path="/student/history"
                  element={
                    <ProtectedRoute allowedRoles={['student', 'security', 'admin']}>
                      <StudentHistoryPage />
                    </ProtectedRoute>
                  }
                />

                {/* Security Command Dashboard (Restricted to Security & Admin) */}
                <Route
                  path="/security"
                  element={
                    <ProtectedRoute allowedRoles={['security', 'admin']}>
                      <SecurityDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* College Project Footer */}
            <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  CampusShield — Student SOS & Emergency Reporting System
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                  Full-Stack College Engineering Project • React + TypeScript + Leaflet + Firebase
                </span>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
