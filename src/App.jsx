import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import SymptomChat from './pages/SymptomChat';
import AnalysisResult from './pages/AnalysisResult';
import History from './pages/History';
import Profile from './pages/Profile';

// Loader component
function PageLoader() {
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 rounded-full border-2 border-med-red/20 border-t-med-red animate-spin"></div>
      <div className="text-gray-400 font-display text-sm tracking-wide">Syncing Medical Systems...</div>
    </div>
  );
}

// Protected Route Shield with Sidebar Layout
function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="flex min-h-screen bg-dark-bg text-gray-200">
      <Sidebar />
      <div className="flex-1 min-h-screen pl-20 md:pl-64 transition-all duration-300 flex flex-col justify-between">
        <main className="p-4 md:p-8 max-w-7xl mx-auto w-full flex-1">
          {children}
        </main>
        
        {/* Attribution Footer */}
        <footer className="w-full py-6 px-4 md:px-8 border-t border-white/5 bg-dark-card/20 text-center flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500 max-w-7xl mx-auto">
          <div>
            &copy; {new Date().getFullYear()} MediCheck AI. All rights reserved.
          </div>
          <div className="flex items-center gap-2">
            <span>Developed by Eng. Mennatullah Ahmed</span>
            <a 
              href="https://github.com/mennatullah-ahmed" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-med-red hover:text-red-400 transition-colors inline-flex items-center gap-1"
              title="View Portfolio"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

// Public Route Guard (redirects to dashboard if already logged in)
function PublicRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={
            <div className="min-h-screen bg-dark-bg">
              <Navbar />
              <Landing />
            </div>
          } />

          {/* Auth Page */}
          <Route path="/auth" element={
            <PublicRoute>
              <Auth />
            </PublicRoute>
          } />

          {/* Protected Dashboard Pages */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/checker" element={
            <ProtectedRoute>
              <SymptomChat />
            </ProtectedRoute>
          } />

          <Route path="/result" element={
            <ProtectedRoute>
              <AnalysisResult />
            </ProtectedRoute>
          } />

          <Route path="/history" element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
