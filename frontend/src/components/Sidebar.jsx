import React from 'react';
import { LayoutDashboard, Package, Tag, Settings, LogOut, Users, Clock, Trash2, Shield, User } from 'lucide-react';
import { authService } from '../api/authService';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Sidebar = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="w-64 glass-panel border-l-0 border-t-0 border-b-0 rounded-none h-screen fixed left-0 top-0 hidden md:flex flex-col p-4 z-40">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-6 px-2 mt-4">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-black text-white text-sm shadow-[0_0_15px_rgba(59,130,246,0.6)] tracking-tight">
          AJ
        </div>
        <h1 className="text-xl tracking-tight">
          <span className="font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-300">AJ</span><span className="font-normal text-slate-400">-Node</span>
        </h1>
      </div>

      {/* User Profile Card */}
      <div className="mb-6 px-4 py-3 bg-slate-800/40 border border-slate-700/50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
            isAdmin ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-primary to-blue-700'
          }`}>
            {user?.username?.charAt(0).toUpperCase() || 'G'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-slate-200 truncate">{user?.username || 'Guest'}</p>
            <div className="flex items-center gap-1">
              {isAdmin
                ? <><Shield size={10} className="text-amber-400" /><p className="text-xs text-amber-400 font-semibold">Administrator</p></>
                : <><User size={10} className="text-blue-400" /><p className="text-xs text-blue-400 font-medium">Operator</p></>
              }
            </div>
          </div>
        </div>

        {/* Role Badge */}
        <div className={`mt-2 px-2 py-1 rounded-md text-center text-xs font-bold ${
          isAdmin
            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
        }`}>
          {isAdmin ? '⚡ Full Access — All Features Enabled' : '🔧 Operator — Limited Access'}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto">

        {/* Main section — everyone */}
        <SectionLabel label="Main" />
        <NavItem to="/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
        <NavItem to="/inventory" icon={<Package size={18} />} label="Inventory" />
        <NavItem to="/categories" icon={<Tag size={18} />} label="Categories" />

        {/* Admin-only section */}
        {isAdmin && (
          <>
            <SectionLabel label="Admin Only" color="amber" />
            <NavItem to="/users" icon={<Users size={18} />} label="User Management" adminOnly />
            <NavItem to="/activity-log" icon={<Clock size={18} />} label="Activity Log" adminOnly badge="AUDIT" />
            <NavItem to="/deleted-items" icon={<Trash2 size={18} />} label="Deleted Items" adminOnly />
          </>
        )}

        {/* Settings — everyone */}
        <SectionLabel label="Account" />
        <NavItem to="/settings" icon={<Settings size={18} />} label="Settings" />
      </nav>

      {/* Logout */}
      <div className="mt-auto pt-4 border-t border-slate-700/30">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-red-400 hover:text-red-300 hover:bg-red-400/10"
        >
          <LogOut size={18} />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
};

const SectionLabel = ({ label, color = 'slate' }) => (
  <p className={`text-xs font-semibold uppercase tracking-wider px-3 pt-4 pb-1 ${
    color === 'amber' ? 'text-amber-600' : 'text-slate-600'
  }`}>
    {color === 'amber' && '🔒 '}{label}
  </p>
);

const NavItem = ({ to, icon, label, adminOnly, badge }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `
      w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200
      ${isActive
        ? adminOnly
            ? 'bg-amber-900/30 text-amber-400 border border-amber-700/30'
            : 'bg-slate-800 text-primary border border-slate-700/50 shadow-lg'
        : adminOnly
            ? 'text-amber-500/70 hover:bg-amber-900/20 hover:text-amber-400'
            : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
      }
    `}
  >
    {({ isActive }) => (
      <>
        {icon}
        <span className="font-medium text-sm">{label}</span>
        {badge && (
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded-full border border-amber-500/30">
            {badge}
          </span>
        )}
        {isActive && !badge && (
          <div className={`ml-auto w-1.5 h-1.5 rounded-full ${adminOnly ? 'bg-amber-400' : 'bg-primary shadow-[0_0_8px_rgba(59,130,246,0.8)]'}`} />
        )}
      </>
    )}
  </NavLink>
);

export default Sidebar;
