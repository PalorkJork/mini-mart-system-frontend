// frontend/src/components/UsersTab.jsx
import { useState, useEffect } from 'react';

function UsersTab({ authHeader }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ username: '', role: 'cashier' });

  // Fetch Users
  const fetchUsers = () => {
    fetch('http://localhost:5000/api/users', { headers: authHeader })
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchUsers();
  }, [authHeader]);

  // Modal Handlers
  const openEditModal = (user) => {
    setEditingId(user.ID);
    setFormData({ username: user.USERNAME, role: user.ROLE });
    setIsModalOpen(true);
  };

  // Submit Edit
  const handleSubmit = (e) => {
    e.preventDefault();
    fetch(`http://localhost:5000/api/users/${editingId}`, {
      method: 'PUT',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    }).then(() => {
      setIsModalOpen(false);
      fetchUsers();
    });
  };

  // Delete User
  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    
    fetch(`http://localhost:5000/api/users/${id}`, { 
      method: 'DELETE', 
      headers: authHeader 
    }).then(res => {
      if (!res.ok) alert('Cannot delete this user. They are tied to existing sales records.');
      fetchUsers();
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden max-w-4xl">
      
      {/* Toolbar */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h2 className="font-bold text-slate-700">Employee Management</h2>
        <span className="text-xs font-medium text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
          Total Staff: {users.length}
        </span>
      </div>

      {/* Data Table */}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-100 text-slate-600 text-sm border-b border-slate-200">
            <th className="p-4 font-semibold w-24">User ID</th>
            <th className="p-4 font-semibold">Username</th>
            <th className="p-4 font-semibold">Role</th>
            <th className="p-4 font-semibold text-right w-48">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="4" className="p-8 text-center text-slate-500">Loading staff data...</td></tr>
          ) : users.length === 0 ? (
            <tr><td colSpan="4" className="p-8 text-center text-slate-500">No users found.</td></tr>
          ) : (
            users.map((user) => (
              <tr 
                key={user.ID} 
                onDoubleClick={() => openEditModal(user)} 
                className="border-b border-slate-100 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                title="Double-click to edit"
              >
                <td className="p-4 text-slate-500 font-medium">#{user.ID}</td>
                <td className="p-4 font-bold text-slate-800">{user.USERNAME}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${user.ROLE === 'manager' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {user.ROLE}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-3">
                    <button onClick={(e) => { e.stopPropagation(); openEditModal(user); }} className="text-blue-600 hover:text-blue-800 font-semibold text-sm transition-colors">Edit</button>
                    <button onClick={(e) => handleDelete(user.ID, e)} className="text-red-500 hover:text-red-700 font-semibold text-sm transition-colors">Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Edit Employee</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input 
                  type="text" 
                  value={formData.username} 
                  onChange={(e) => setFormData({...formData, username: e.target.value})} 
                  required 
                  className="w-full border border-slate-300 rounded-lg p-2 focus:border-emerald-500 focus:outline-none" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                <select 
                  value={formData.role} 
                  onChange={(e) => setFormData({...formData, role: e.target.value})} 
                  className="w-full border border-slate-300 rounded-lg p-2 focus:border-emerald-500 focus:outline-none bg-white"
                >
                  <option value="cashier">Cashier</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg transition-colors shadow-sm">Update Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersTab;