import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { authService } from '../api/authService';

const Users = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await authService.getAllUsers();
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <header className="mb-8">
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400">User Management</h2>
          <p className="text-slate-400 mt-1">View and manage all registered system users.</p>
        </header>

        <div className="glass-panel overflow-hidden border-slate-700/50 bg-slate-800/20">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700 text-sm font-medium text-slate-400">
                <th className="py-4 px-6 text-center w-16">ID</th>
                <th className="py-4 px-6">Username</th>
                <th className="py-4 px-6">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-8 text-center text-slate-500">Loading users...</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors group">
                    <td className="py-4 px-6 text-center text-slate-500 font-mono text-sm">{u.id}</td>
                    <td className="py-4 px-6 font-medium text-slate-200 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300">
                        <UserIcon size={16} />
                      </div>
                      {u.username}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        <Shield size={12} className="mr-1.5" />
                        {u.role === 'ROLE_USER' ? 'Admin' : u.role}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </Layout>
  );
};

export default Users;
