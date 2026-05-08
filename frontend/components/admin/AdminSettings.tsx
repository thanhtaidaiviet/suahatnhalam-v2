'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, LoaderCircle, Users } from 'lucide-react';
import { useToast } from '@/lib/hooks/useToast';

interface AdminUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: string;
}

export function AdminSettings() {
  const { success, error } = useToast();
  
  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [CPasswordLoading, setCPasswordLoading] = useState(false);

  // Create admin state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('admin');
  const [CAdminLoading, setCAdminLoading] = useState(false);

  // Admin list state
  const [adminList, setAdminList] = useState<AdminUser[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [modifiedRoles, setModifiedRoles] = useState<Record<string, string>>({});

  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : '';
  const currentRole = typeof window !== 'undefined' ? localStorage.getItem('admin_role') : '';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const fetchAdmins = async () => {
    setListLoading(true);
    try {
      const res = await fetch(`${apiUrl}/admin/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminList(data);
      }
    } catch (error) {
      console.error('Failed to fetch admin list', error);
    } finally {
      setListLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string) => {
    const newRole = modifiedRoles[userId];
    if (!newRole) return;

    try {
      const res = await fetch(`${apiUrl}/admin/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        success('Cáº­p nháº­t quyá»n thÃ nh cÃ´ng!');
        setModifiedRoles((prev) => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
        fetchAdmins(); // Refresh thay vÃ¬ reload
      } else {
        const data = await res.json();
        error(data.message || 'Cáº­p nháº­t quyá»n tháº¥t báº¡i.');
      }
    } catch (err) {
      error('Lá»—i há»‡ thá»‘ng. Thá»­ láº¡i sau.');
    }
  };

  const handleRoleChange = (userId: string, role: string) => {
    setModifiedRoles(prev => ({ ...prev, [userId]: role }));
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setCPasswordLoading(true);

    try {
      const res = await fetch(`${apiUrl}/admin/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (res.ok) {
        success('Äá»•i máº­t kháº©u thÃ nh cÃ´ng!');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        const data = await res.json();
        error(data.message || 'Äá»•i máº­t kháº©u tháº¥t báº¡i. Máº­t kháº©u hiá»‡n táº¡i cÃ³ thá»ƒ sai.');
      }
    } catch(err) {
      error('Lá»—i há»‡ thá»‘ng. Thá»­ láº¡i sau.');
    } finally {
      setCPasswordLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCAdminLoading(true);

    try {
      const res = await fetch(`${apiUrl}/admin/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: newAdminEmail,
          password: newAdminPassword,
          name: newAdminName,
          role: newAdminRole
        })
      });

      if (res.ok) {
        success('Táº¡o tÃ i khoáº£n thÃ nh cÃ´ng!');
        setNewAdminEmail('');
        setNewAdminPassword('');
        setNewAdminName('');
        setNewAdminRole('admin');
        fetchAdmins(); // refresh list
      } else {
        const data = await res.json();
        error(Array.isArray(data.message) ? data.message[0] : (data.message || 'Táº¡o tháº¥t báº¡i. Email cÃ³ thá»ƒ Ä‘Ã£ tá»“n táº¡i.'));
      }
    } catch(err) {
      error('Lá»—i há»‡ thá»‘ng. Thá»­ láº¡i sau.');
    } finally {
      setCAdminLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Change Password Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-pink-50 rounded-lg text-pink-600">
              <Shield className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Äá»•i máº­t kháº©u</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Máº­t kháº©u hiá»‡n táº¡i</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Máº­t kháº©u má»›i</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                required
                minLength={6}
              />
            </div>
            <button
              type="submit"
              disabled={CPasswordLoading}
              className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex justify-center items-center"
            >
              {CPasswordLoading ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Cáº­p nháº­t máº­t kháº©u'}
            </button>
          </form>
        </div>

        {/* Create Account Form (Hidden for edit role) */}
        {currentRole !== 'edit' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <UserPlus className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Táº¡o tÃ i khoáº£n Admin</h2>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Há» tÃªn</label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vai trÃ²</label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
                >
                  <option value="admin">Quáº£n trá»‹ viÃªn (Admin)</option>
                  <option value="edit">BiÃªn táº­p viÃªn (Edit)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Máº­t kháº©u khá»Ÿi táº¡o</label>
                <input
                  type="password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  required
                  minLength={6}
                />
              </div>
              <button
                type="submit"
                disabled={CAdminLoading}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex justify-center items-center"
              >
                {CAdminLoading ? <LoaderCircle className="w-5 h-5 animate-spin" /> : 'Táº¡o tÃ i khoáº£n'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Admin List Table */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
            <Users className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800">Danh sÃ¡ch tÃ i khoáº£n</h2>
        </div>
        
        {listLoading ? (
          <div className="flex justify-center p-8">
            <LoaderCircle className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-sm font-medium text-gray-600">TÃªn</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-600">Email</th>
                  <th className="py-3 px-4 text-sm font-medium text-gray-600">Vai trÃ²</th>
                </tr>
              </thead>
              <tbody>
                {adminList.map((user, idx) => {
                  const userId = user._id ?? String(idx);
                  return (
                  <tr key={userId} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-800 font-medium">{user.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{user.email}</td>
                    <td className="py-3 px-4 text-sm">
                      {user.role === 'superadmin' || currentRole === 'edit' ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === 'superadmin' ? 'bg-red-100 text-red-700' :
                          user.role === 'admin' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {user.role === 'superadmin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Edit'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <select
                            className={`text-xs border rounded-md px-2 py-1 outline-none font-medium ${
                              (modifiedRoles[userId] || user.role) === 'admin' ? 'bg-blue-50 border-blue-200 text-blue-700 focus:ring-blue-400' : 'bg-green-50 border-green-200 text-green-700 focus:ring-green-400'
                            }`}
                            value={modifiedRoles[userId] || user.role}
                            onChange={(e) => handleRoleChange(userId, e.target.value)}
                          >
                            <option value="admin">Admin</option>
                            <option value="edit">Edit</option>
                          </select>
                          {modifiedRoles[userId] && modifiedRoles[userId] !== user.role && (
                            <button
                              onClick={() => handleUpdateRole(userId)}
                              className="px-2 py-1 bg-pink-600 hover:bg-pink-700 text-white text-xs rounded shadow-sm font-medium transition-colors"
                            >
                              XÃ¡c nháº­n
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                  );
                })}
                {adminList.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-gray-500">ChÆ°a cÃ³ tÃ i khoáº£n nÃ o.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
