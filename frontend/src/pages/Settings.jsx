import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { Settings as SettingsIcon, User, Moon, Sun, Bell } from 'lucide-react';
import { authService } from '../api/authService';

const Settings = () => {
  const user = authService.getCurrentUser();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('nexus-theme') !== 'light';
  });
  const [emailAlerts, setEmailAlerts] = useState(() => {
    return localStorage.getItem('nexus-email-alerts') !== 'false';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light-mode');
      localStorage.setItem('nexus-theme', 'dark');
    } else {
      document.documentElement.classList.add('light-mode');
      localStorage.setItem('nexus-theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('nexus-email-alerts', emailAlerts);
  }, [emailAlerts]);

  const ToggleSwitch = ({ checked, onChange, id }) => (
    <button
      id={id}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        checked ? 'bg-primary' : 'bg-slate-600'
      }`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <header className="mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-200 to-slate-400">System Settings</h2>
          <p className="text-slate-400 mt-1">Manage your profile and application preferences.</p>
        </header>

        <div className="max-w-2xl space-y-6">
          {/* Profile Card */}
          <div className="glass-panel p-8">
            <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
              <User size={20} className="text-primary" />
              Profile Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Username</label>
                <div className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 font-medium">
                  {user?.username || 'Guest'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Account Role</label>
                <div className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-primary font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {user?.role === 'ROLE_USER' ? 'Administrator' : 'Standard User'}
                </div>
              </div>
            </div>
          </div>

          {/* Appearance Card */}
          <div className="glass-panel p-8">
            <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
              {isDarkMode ? <Moon size={20} className="text-primary" /> : <Sun size={20} className="text-amber-400" />}
              Appearance
            </h3>
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-slate-200 font-medium">Dark Mode</p>
                <p className="text-slate-400 text-sm mt-0.5">
                  {isDarkMode ? 'Currently in dark mode — great for low light' : 'Currently in light mode — great for printing'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Sun size={16} className="text-amber-400 opacity-60" />
                <ToggleSwitch id="dark-mode-toggle" checked={isDarkMode} onChange={setIsDarkMode} />
                <Moon size={16} className="text-blue-400 opacity-60" />
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div className="glass-panel p-8">
            <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
              <Bell size={20} className="text-primary" />
              Notifications
            </h3>
            <div className="flex items-center justify-between py-3 border-b border-slate-700/40">
              <div>
                <p className="text-slate-200 font-medium">Low Stock Email Alerts</p>
                <p className="text-slate-400 text-sm mt-0.5">Daily 8 AM alert when items fall below threshold</p>
              </div>
              <ToggleSwitch id="email-alerts-toggle" checked={emailAlerts} onChange={setEmailAlerts} />
            </div>
            <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <p className="text-blue-300 text-sm">
                📧 Configure your email in <code className="bg-slate-800 px-1.5 py-0.5 rounded text-xs">application.properties</code> under <code className="bg-slate-800 px-1.5 py-0.5 rounded text-xs">MAIL_USERNAME</code> / <code className="bg-slate-800 px-1.5 py-0.5 rounded text-xs">MAIL_PASSWORD</code> environment variables.
              </p>
            </div>
          </div>

          {/* System Info */}
          <div className="glass-panel p-8">
            <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
              <SettingsIcon size={20} className="text-primary" />
              System Info
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Application', value: 'AJ-Node v2.0' },
                { label: 'Backend', value: 'Spring Boot 3.2.4 (Java 17)' },
                { label: 'Frontend', value: 'React 19 + Vite 8' },
                { label: 'Database', value: 'MySQL 8.0' },
                { label: 'Features', value: 'Soft Deletes · Audit Log · CSV · PDF · Charts' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-400 text-sm">{label}</span>
                  <span className="text-slate-200 text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};

export default Settings;
