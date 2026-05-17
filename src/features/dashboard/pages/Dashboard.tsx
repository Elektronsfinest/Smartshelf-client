import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import MiniProfile from '../../../components/MiniProfile';

interface User {
  id: number;
  nickname: string;
  email: string;
  friend_code: string;
  last_seen: string | null;
  profile_pic: string | null;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfileAndUsers = async () => {
      try {
        const meRes = await fetch(`${import.meta.env.VITE_API_URL}/users/me/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!meRes.ok) throw new Error('Not auth');
        const meData = await meRes.json();
        
        if (meData.email.toLowerCase() !== 'adminme@gmail.com') {
          navigate('/');
          return;
        }

        const usersRes = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!usersRes.ok) throw new Error('Failed to fetch users');
        setUsers(await usersRes.json());
        setLoading(false);
      } catch (err: any) {
        setLoading(false);
        alert("Error: " + err.message);
      }
    };

    fetchProfileAndUsers();
  }, [navigate]);

  const handleResetPassword = async (userId: number) => {
    if (!window.confirm("Are you sure you want to reset this user's password to 'reset123'?")) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${userId}/reset-password`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) alert("Password reset successfully.");
      else alert("Failed to reset password.");
    } catch (e) {
      alert("Error resetting password.");
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm("WARNING: This will permanently delete the user and all their data. Are you sure?")) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== userId));
        alert("User deleted.");
      } else {
        alert("Failed to delete user.");
      }
    } catch (e) {
      alert("Error deleting user.");
    }
  };

  if (loading) return <div className="p-12 text-center">Loading...</div>;

  const filteredUsers = users.filter(u => 
    (u.nickname || "").toLowerCase().includes(search.toLowerCase()) || 
    (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="serif text-4xl mb-8 text-on-surface">Admin Panel</h1>
      
      <div className="mb-6 flex">
        <input 
          type="text" 
          placeholder="Search users by name or email..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md bg-surface-container border border-outline-variant rounded-md px-4 py-2 font-body text-on-surface focus:outline-none focus:border-primary"
        />
      </div>

      <div className="bg-surface-container-low rounded-xl border border-outline-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container border-b border-outline-variant/30 text-sm font-label text-secondary uppercase tracking-wider">
                <th className="p-4 font-bold">ID</th>
                <th className="p-4 font-bold">User</th>
                <th className="p-4 font-bold">Email</th>
                <th className="p-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-surface-container-lowest transition-colors">
                  <td className="p-4 text-sm font-body text-secondary">{u.id}</td>
                  <td className="p-4">
                    <div 
                      className="flex items-center space-x-3 cursor-pointer group/user"
                      onClick={() => setSelectedUserId(u.id)}
                    >
                      {u.profile_pic ? (
                        <img src={`${import.meta.env.VITE_API_URL}${u.profile_pic}`} className="w-8 h-8 rounded-full object-cover group-hover/user:ring-2 ring-primary/30 transition-all" alt="" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center font-bold text-primary group-hover/user:bg-primary/10 transition-colors">
                          {u.nickname ? u.nickname[0].toUpperCase() : '?'}
                        </div>
                      )}
                      <span className="font-bold text-on-surface group-hover/user:text-primary transition-colors">{u.nickname}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm font-body text-secondary">{u.email}</td>
                  <td className="p-4 text-right space-x-2">
                    <button 
                      onClick={() => handleResetPassword(u.id)}
                      className="text-xs font-bold uppercase tracking-wide bg-surface-container hover:bg-surface-container-highest px-3 py-1.5 rounded text-primary transition-colors"
                    >
                      Reset Pw
                    </button>
                    <button 
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-xs font-bold uppercase tracking-wide bg-error/10 hover:bg-error/20 px-3 py-1.5 rounded text-error transition-colors"
                      disabled={u.email === 'adminme@gmail.com'}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {users.length > 0 && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-secondary italic">No users matching search.</td>
                </tr>
              )}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-secondary italic">No users found in database.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {selectedUserId && (
        <MiniProfile 
          userId={selectedUserId} 
          onClose={() => setSelectedUserId(null)} 
        />
      )}
    </div>
  );
}
