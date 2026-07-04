// frontend/src/components/CategoriesTab.jsx
import { useState, useEffect } from 'react';

function CategoriesTab({ authHeader }) {
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('id'); // NEW: Sorting state

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingId, setEditingId] = useState(null);
  const [catName, setCatName] = useState('');

  // Fetch Categories
  const fetchCategories = () => {
    fetch('http://localhost:5000/api/categories', { headers: authHeader })
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // NEW: Sorting Logic
  const sortedCategories = [...categories].sort((a, b) => {
    if (sortBy === 'name') return a.CATEGORY_NAME.localeCompare(b.CATEGORY_NAME);
    return a.ID - b.ID; // Default sort by ID
  });

  // Modal Handlers
  const openAddModal = () => {
    setModalMode('add');
    setCatName('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setModalMode('edit');
    setEditingId(cat.ID);
    setCatName(cat.CATEGORY_NAME);
    setIsModalOpen(true);
  };

  // Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();
    const url = modalMode === 'add' ? 'http://localhost:5000/api/categories' : `http://localhost:5000/api/categories/${editingId}`;
    const method = modalMode === 'add' ? 'POST' : 'PUT';
    
    fetch(url, {
      method,
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_name: catName }),
    }).then(() => {
      setIsModalOpen(false);
      fetchCategories();
    });
  };

  // Delete Handler
  const handleDelete = (id, e) => {
    e.stopPropagation(); // Stop row double-click from firing
    if (!window.confirm('Delete this category? (Will fail if products are using it)')) return;
    fetch(`http://localhost:5000/api/categories/${id}`, { method: 'DELETE', headers: authHeader })
      .then(res => {
        if (!res.ok) alert('Cannot delete: This category is currently assigned to products.');
        fetchCategories();
      });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden max-w-4xl">
      
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-4">
          <h2 className="font-bold text-slate-700">Category Management</h2>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)} 
            className="border border-slate-300 rounded-lg p-1.5 text-sm bg-white cursor-pointer"
          >
            <option value="id">Sort by ID</option>
            <option value="name">Sort A-Z</option>
          </select>
        </div>
        <button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm shadow-sm">
          + Add Category
        </button>
      </div>

      {/* Data Table */}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-100 text-slate-600 text-sm border-b border-slate-200">
            <th className="p-4 font-semibold w-24">ID</th>
            <th className="p-4 font-semibold">Category Name</th>
            <th className="p-4 font-semibold text-right w-48">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedCategories.map((cat) => (
            <tr 
              key={cat.ID} 
              onDoubleClick={() => openEditModal(cat)} // NEW: Double-click to edit
              className="border-b border-slate-100 hover:bg-emerald-50/50 transition-colors cursor-pointer"
              title="Double-click to edit"
            >
              <td className="p-4 text-slate-500 font-medium">#{cat.ID}</td>
              <td className="p-4 font-bold text-slate-800">{cat.CATEGORY_NAME}</td>
              <td className="p-4 text-right">
                <div className="flex justify-end gap-3">
                  <button onClick={(e) => { e.stopPropagation(); openEditModal(cat); }} className="text-blue-600 hover:text-blue-800 font-semibold text-sm transition-colors">Edit</button>
                  <button onClick={(e) => handleDelete(cat.ID, e)} className="text-red-500 hover:text-red-700 font-semibold text-sm transition-colors">Delete</button>
                </div>
              </td>
            </tr>
          ))}
          {sortedCategories.length === 0 && (
            <tr><td colSpan="3" className="p-8 text-center text-slate-500">No categories found.</td></tr>
          )}
        </tbody>
      </table>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">{modalMode === 'add' ? 'Add Category' : 'Edit Category'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
              <input type="text" value={catName} onChange={(e) => setCatName(e.target.value)} required className="w-full border border-slate-300 rounded-lg p-2 focus:border-emerald-500 focus:outline-none mb-6" />
              <div className="flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg transition-colors shadow-sm">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoriesTab;