import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Activity, ShieldPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-dark-bg/60 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <Activity className="w-8 h-8 text-med-red heartbeat-active" />
            <div className="absolute inset-0 bg-med-red/20 blur-md rounded-full scale-110"></div>
          </div>
          <span className="font-display font-bold text-xl tracking-wide bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
            MediCheck <span className="text-med-red">AI</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Features</a>
          <a href="#technology" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Tech Stack</a>
          <a href="#disclaimer" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Safety</a>
          
          {currentUser ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="glass-btn-primary py-2 text-sm">
                Dashboard
              </Link>
              <button onClick={logout} className="glass-btn-secondary py-2 text-sm">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/auth" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">
                Sign In
              </Link>
              <Link to="/auth?signup=true" className="glass-btn-primary py-2 px-5 text-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden absolute top-18 left-0 w-full bg-dark-bg/95 backdrop-blur-xl border-b border-white/5 py-6 px-6 flex flex-col gap-6 animate-fadeIn">
          <a 
            href="#features" 
            onClick={() => setIsOpen(false)}
            className="text-gray-300 hover:text-white transition-colors text-lg font-medium"
          >
            Features
          </a>
          <a 
            href="#technology" 
            onClick={() => setIsOpen(false)}
            className="text-gray-300 hover:text-white transition-colors text-lg font-medium"
          >
            Tech Stack
          </a>
          <a 
            href="#disclaimer" 
            onClick={() => setIsOpen(false)}
            className="text-gray-300 hover:text-white transition-colors text-lg font-medium"
          >
            Safety
          </a>
          
          <div className="h-[1px] bg-white/5 my-2"></div>
          
          {currentUser ? (
            <div className="flex flex-col gap-4">
              <Link 
                to="/dashboard" 
                onClick={() => setIsOpen(false)}
                className="glass-btn-primary w-full text-center"
              >
                Go to Dashboard
              </Link>
              <button 
                onClick={() => { logout(); setIsOpen(false); }}
                className="glass-btn-secondary w-full"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <Link 
                to="/auth" 
                onClick={() => setIsOpen(false)}
                className="text-center text-gray-300 hover:text-white py-2 text-lg font-medium"
              >
                Sign In
              </Link>
              <Link 
                to="/auth?signup=true" 
                onClick={() => setIsOpen(false)}
                className="glass-btn-primary w-full text-center"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
