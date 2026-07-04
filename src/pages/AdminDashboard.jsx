// frontend/src/pages/AdminDashboard.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InventoryTab from '../components/InventoryTab';
import CategoriesTab from '../components/CategoriesTab';
import SalesTab from '../components/SalesTab';
import ReportsTab from '../components/ReportsTab';
import UsersTab from '../components/UsersTab';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('inventory');
  
  // This auth header is passed down to every child component so they can safely fetch their own data
  const authHeader = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto relative">
        
        {/* HEADER */}
        <header className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Manager Dashboard</h1>
            <p className="text-slate-500">Welcome, {localStorage.getItem('role')}</p>
          </div>
          <button onClick={handleLogout} className="text-sm font-medium text-slate-500 hover:text-red-600 transition-colors">
            Sign Out
          </button>
        </header>

        {/* TAB NAVIGATION */}
        <div className="flex gap-4 mb-8 border-b border-slate-200 pb-px">
          <button onClick={() => setActiveTab('inventory')} className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'inventory' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Inventory</button>
          <button onClick={() => setActiveTab('categories')} className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'categories' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Categories</button>
          <button onClick={() => setActiveTab('sales')} className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'sales' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Sales History</button>
          <button onClick={() => setActiveTab('reports')} className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'reports' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Analytics & Reports</button>
          <button onClick={() => setActiveTab('users')} className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'users' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Staff Management</button>
        </div>

        {/* TAB CONTENT RENDERING */}
        <div className="transition-opacity duration-300">
          {activeTab === 'inventory' && <InventoryTab authHeader={authHeader} />}
          {activeTab === 'categories' && <CategoriesTab authHeader={authHeader} />}
          {activeTab === 'sales' && <SalesTab authHeader={authHeader} />}
          {activeTab === 'reports' && <ReportsTab authHeader={authHeader} />}
          {activeTab === 'users' && <UsersTab authHeader={authHeader} />}
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;