import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquareHeart, 
  History, 
  UserCog, 
  LogOut, 
  Activity, 
  ChevronLeft, 
  ChevronRight,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout, isDemoMode } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Symptom Check', path: '/checker', icon: MessageSquareHeart },
    { name: 'Medical History', path: '/history', icon: History },
    { name: 'Profile & Settings', path: '/profile', icon: UserCog },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <aside 
      className={`
        fixed top-0 left-0 h-screen z-40 bg-dark-bg/80 backdrop-blur-xl border-r border-white/5 flex flex-col justify-between transition-all duration-300
        ${collapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Top Header */}
      <div>
        <div className="h-18 px-6 flex items-center justify-between border-b border-white/5">
          <Link to="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <Activity className="w-8 h-8 text-med-red shrink-0 heartbeat-active" />
            {!collapsed && (
              <span className="font-display font-bold text-lg tracking-wide text-white whitespace-nowrap">
                MediCheck<span className="text-med-red">AI</span>
              </span>
            )}
          </Link>
          
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Status Indicator */}
        {!collapsed && (
          <div className="mx-4 mt-4 px-4 py-2 rounded-xl border border-white/5 bg-white/5 flex items-center gap-2">
            <Database className={`w-3.5 h-3.5 ${isDemoMode ? 'text-yellow-500' : 'text-emerald-500'}`} />
            <span className="text-[10px] uppercase font-semibold tracking-wider text-gray-400">
              {isDemoMode ? 'Demo Workspace' : 'Firebase Cloud Active'}
            </span>
          </div>
        )}

        {/* Menu Navigation */}
        <nav className="mt-6 px-3 flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.path === '/checker' && location.pathname.startsWith('/result'));

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-red-500/10 to-red-500/0 text-white border-l-2 border-med-red' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                `}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-med-red' : ''}`} />
                {!collapsed && <span className="text-sm font-medium">{item.name}</span>}
                
                {/* Collapsed Tooltip */}
                {collapsed && (
                  <div className="absolute left-20 bg-dark-bg/95 border border-white/10 text-white text-xs py-1.5 px-3 rounded-lg opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-xl whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Information & Log Out */}
      <div className="border-t border-white/5 p-3 flex flex-col gap-1.5">
        {currentUser && !collapsed && (
          <div className="px-3 py-2 flex items-center gap-3 bg-white/5 rounded-xl border border-white/5 mb-2">
            <img 
              src={currentUser.photoURL} 
              alt={currentUser.displayName} 
              className="w-9 h-9 rounded-lg bg-dark-bg border border-white/10"
            />
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-white truncate">{currentUser.displayName}</div>
              <div className="text-[10px] text-gray-500 truncate">{currentUser.email}</div>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="
            flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 text-gray-400 hover:bg-red-500/10 hover:text-red-400 group relative w-full
          "
        >
          <LogOut className="w-5 h-5 shrink-0 group-hover:scale-105" />
          {!collapsed && <span className="text-sm font-medium">Log Out</span>}
          
          {collapsed && (
            <div className="absolute left-20 bg-dark-bg/95 border border-red-500/20 text-red-400 text-xs py-1.5 px-3 rounded-lg opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-xl whitespace-nowrap z-50">
              Log Out
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
