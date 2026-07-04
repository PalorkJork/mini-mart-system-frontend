// frontend/src/components/InventoryTab.jsx
import { useState, useEffect } from 'react';

function InventoryTab({ authHeader }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('id');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ product_name: '', price: '', stock: '', category_id: '', image: null });
  const [imagePreview, setImagePreview] = useState(null);

  // New States for Restock Modal
  const [suppliers, setSuppliers] = useState([]);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [restockData, setRestockData] = useState({ productId: '', productName: '', supplierId: '', quantity: '', totalCost: '' });

  const fetchProducts = () => {
    fetch('http://localhost:5000/api/products', { headers: authHeader })
      .then(res => res.json())
      .then(data => { setProducts(data); setLoading(false); });
  };

  const fetchCategories = () => {
    fetch('http://localhost:5000/api/categories', { headers: authHeader })
      .then(res => res.json())
      .then(data => setCategories(data));
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    // NEW: Fetch suppliers for the dropdown
    fetch('http://localhost:5000/api/suppliers', { headers: authHeader })
      .then(res => res.json())
      .then(data => setSuppliers(data))
      .catch(err => console.error("Failed to load suppliers:", err));
  }, [authHeader]);

  const filteredAndSortedProducts = products
    .filter(p => p.PRODUCT_NAME.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.PRODUCT_NAME.localeCompare(b.PRODUCT_NAME);
      if (sortBy === 'category') return (a.CATEGORY_NAME || '').localeCompare(b.CATEGORY_NAME || '');
      return a.ID - b.ID;
    });

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file)); 
    }
  };

  // --- MODAL OPENERS ---
  const openAddModal = () => {
    setModalMode('add');
    setFormData({ product_name: '', price: '', stock: '', category_id: categories[0]?.ID || '', image: null });
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setModalMode('edit');
    setEditingId(product.ID);
    setFormData({ product_name: product.PRODUCT_NAME, price: product.PRICE, stock: product.STOCK, category_id: product.CATEGORY_ID || categories[0]?.ID, image: null });
    setImagePreview(`http://localhost:5000/uploads/${product.IMAGE_FILENAME}`); 
    setIsModalOpen(true);
  };

  const openRestockModal = (product) => {
    setRestockData({ 
      productId: product.ID, 
      productName: product.PRODUCT_NAME, 
      supplierId: suppliers[0]?.ID || '', 
      quantity: '', 
      totalCost: '' 
    });
    setIsRestockModalOpen(true);
  };

  // --- SUBMIT HANDLERS ---
  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = new FormData();
    submitData.append('product_name', formData.product_name);
    submitData.append('price', formData.price);
    submitData.append('stock', formData.stock);
    submitData.append('category_id', formData.category_id);
    if (formData.image) submitData.append('image', formData.image);

    const url = modalMode === 'add' ? 'http://localhost:5000/api/products' : `http://localhost:5000/api/products/${editingId}`;
    const method = modalMode === 'add' ? 'POST' : 'PUT';

    fetch(url, { method, headers: authHeader, body: submitData })
      .then(() => { setIsModalOpen(false); fetchProducts(); });
  };

  const handleDelete = (id) => {
    if (!window.confirm('Remove this item?')) return;
    fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE', headers: authHeader }).then(() => fetchProducts());
  };

  // NEW: Restock Submit Handler
  const handleRestockSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:5000/api/inventory/restock', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify(restockData),
    })
    .then(async (res) => {
      if (!res.ok) throw new Error('Restock failed');
      alert('📦 Stock successfully received and updated!');
      setIsRestockModalOpen(false);
      fetchProducts(); // Refresh the table to show new stock numbers!
    })
    .catch(err => alert('Restock Transaction Failed'));
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500 w-full md:w-64"
          />
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 bg-slate-50 cursor-pointer"
          >
            <option value="id">Sort by ID</option>
            <option value="name">Sort by Name</option>
            <option value="category">Sort by Category</option>
          </select>
        </div>
        
        <button 
          onClick={openAddModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-lg transition-colors w-full md:w-auto shadow-sm shadow-emerald-200"
        >
          + Add New Product
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="p-4 font-semibold w-16">ID</th>
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Price</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-slate-400">Loading inventory...</td></tr>
              ) : (
                filteredAndSortedProducts.map((product) => (
                  <tr key={product.ID} onDoubleClick={() => openEditModal(product)} title="Double-click to edit product" className="border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
                    <td className="p-4 font-medium text-slate-500">#{product.ID}</td>
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-slate-100 overflow-hidden flex-shrink-0">
                        <img src={`http://localhost:5000/uploads/${product.IMAGE_FILENAME}`} alt="" className="w-full h-full object-cover mix-blend-multiply" onError={(e) => { e.target.src = 'https://via.placeholder.com/40' }} />
                      </div>
                      <span className="font-bold text-slate-700">{product.PRODUCT_NAME}</span>
                    </td>
                    <td className="p-4 text-slate-600 text-sm">{product.CATEGORY_NAME || 'Uncategorized'}</td>
                    <td className="p-4 text-emerald-600 font-bold">${product.PRICE.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${product.STOCK > 10 ? 'bg-slate-100 text-slate-600' : product.STOCK > 0 ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>
                        {product.STOCK} in stock
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {/* NEW: Restock Button */}
                      <button onClick={() => openRestockModal(product)} className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded transition-colors uppercase tracking-wider">
                        Receive Stock
                      </button>
                      <button onClick={() => openEditModal(product)} className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded transition-colors uppercase tracking-wider">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(product.ID)} className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded transition-colors uppercase tracking-wider">
                        Del
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORIGINAL MODAL: Add/Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">{modalMode === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Name</label>
                <input type="text" name="product_name" value={formData.product_name} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price ($)</label>
                  <input type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none" disabled={modalMode === 'edit'} title={modalMode === 'edit' ? "Use the Restock button to add inventory" : ""} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                <select name="category_id" value={formData.category_id} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none bg-white">
                  {categories.map(c => <option key={c.ID} value={c.ID}>{c.CATEGORY_NAME}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Image</label>
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
                {imagePreview && <img src={imagePreview} alt="Preview" className="mt-3 h-24 rounded border border-slate-200" />}
              </div>
              <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-colors mt-2">
                {modalMode === 'add' ? 'Save Product' : 'Update Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NEW MODAL: Restock Inventory */}
      {isRestockModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border-t-4 border-blue-500">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Receive Shipment</h2>
                <p className="text-xs text-slate-500 font-medium mt-1">Restocking: <span className="text-blue-600 font-bold">{restockData.productName}</span></p>
              </div>
              <button onClick={() => setIsRestockModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleRestockSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Supplier</label>
                <select 
                  name="supplierId" 
                  value={restockData.supplierId} 
                  onChange={(e) => setRestockData({...restockData, supplierId: e.target.value})} 
                  required 
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white cursor-pointer"
                >
                  {suppliers.map(s => <option key={s.ID} value={s.ID}>{s.SUPPLIER_NAME}</option>)}
                </select>
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Qty Received</label>
                  <input 
                    type="number" 
                    min="1"
                    name="quantity" 
                    value={restockData.quantity} 
                    onChange={(e) => setRestockData({...restockData, quantity: e.target.value})} 
                    required 
                    placeholder="e.g. 50"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" 
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Total Invoice Cost ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    name="totalCost" 
                    value={restockData.totalCost} 
                    onChange={(e) => setRestockData({...restockData, totalCost: e.target.value})} 
                    required 
                    placeholder="e.g. 120.00"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" 
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mt-2">
                <p className="text-xs text-blue-700 font-medium">
                  This action will securely update the stock levels and permanently record the financial expense in the database.
                </p>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-md active:scale-95 mt-2">
                Confirm & Receive Stock
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default InventoryTab;