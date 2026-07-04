// frontend/src/pages/POS.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function POS() {
  const navigate = useNavigate();
  const authHeader = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState(''); // Live search tracking
  
  // The Live Shopping Cart
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const [customerPhone, setCustomerPhone] = useState('');
  const [customerPoints, setCustomerPoints] = useState(null);
  const [applyDiscount, setApplyDiscount] = useState(false);

  // Auto-lookup customer when phone number hits 10 digits
  useEffect(() => {
    if (customerPhone.length >= 10) {
      fetch(`http://localhost:5000/api/customers/${customerPhone}`, { headers: authHeader })
        .then(res => res.json())
        .then(data => {
            setCustomerPoints(data.points);
            if (data.points < 100) setApplyDiscount(false); // Reset if they don't have enough
        });
    } else {
      setCustomerPoints(null);
      setApplyDiscount(false);
    }
  }, [customerPhone]);

  // Fetch Inventory on load
  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/products', { headers: authHeader }).then(res => res.json()),
      fetch('http://localhost:5000/api/categories', { headers: authHeader }).then(res => res.json())
    ])
    .then(([prodData, catData]) => {
      setProducts(prodData);
      setCategories(catData);
      setLoading(false);
    })
    .catch(err => console.error("Error loading POS data", err));
  }, []);

  // --- CART LOGIC ---
  const addToCart = (product) => {
    if (product.STOCK <= 0) return; // Completely block out-of-stock clicks

    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.ID === product.ID);
      if (existingItem) {
        if (existingItem.quantity >= product.STOCK) {
          alert(`Insufficient items remaining! Only ${product.STOCK} items left in stock.`);
          return currentCart;
        }
        return currentCart.map(item => 
          item.ID === product.ID ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(currentCart => currentCart.filter(item => item.ID !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart(currentCart => currentCart.map(item => {
      if (item.ID === productId) {
        const newQty = item.quantity + delta;
        if (newQty > item.STOCK) {
          alert('Requested quantity exceeds available inventory limits.');
          return item;
        }
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return alert('Cart is empty!');
    
    fetch('http://localhost:5000/api/sales/checkout', {
      method: 'POST',
      headers: {
        ...authHeader,
        'Content-Type': 'application/json'
      },
body: JSON.stringify({
        cart: cart,
        totalAmount: cartTotal,
        customerPhone: customerPhone.length >= 10 ? customerPhone : null,
        pointsUsed: applyDiscount ? 100 : 0
      })
    })
    .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    })
    .then(data => {
        alert(`Transaction Completed! Receipt #${data.receiptId}`);
        setCart([]);
        window.location.reload(); 
    })
    .catch(err => {
        alert(`Transaction Aborted:\n${err.message}`);
    });
  };

  // --- ADVANCED UI MULTI-FILTER LOGIC ---
  // const cartTotal = cart.reduce((sum, item) => sum + (item.PRICE * item.quantity), 0);

  const subTotal = cart.reduce((sum, item) => sum + (item.PRICE * item.quantity), 0);
  const discountAmount = applyDiscount ? 10.00 : 0;
  const cartTotal = Math.max(0, subTotal - discountAmount);
  
  // Filters by category select AND matches character strings in real-time
  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'All' || product.CATEGORY_ID === Number(activeCategory);
    const matchesSearch = product.PRODUCT_NAME.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      
      {/* POS Header */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md z-10">
        <div>
          <h1 className="text-xl font-black tracking-widest text-emerald-400">MINI MART POS</h1>
          <p className="text-xs text-slate-400 uppercase tracking-wider">Cashier: {localStorage.getItem('username')}</p>
        </div>
        <button 
          onClick={() => { localStorage.clear(); navigate('/'); }} 
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded font-bold text-sm transition-colors"
        >
          Close Register
        </button>
      </header>

      {/* Main POS Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT PANEL: Products & Unified Toolbar */}
        <div className="w-2/3 flex flex-col bg-slate-50 border-r border-slate-200">
          
          {/* MODERN TOOLBAR: Search Bar and Category Dropdown side-by-side */}
          <div className="p-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row gap-3 shadow-sm items-center">
            
            {/* Real-time Text Input Filter */}
            <div className="relative w-full sm:flex-1">
              <input 
                type="text"
                placeholder="Search product name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-slate-300 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-slate-50"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 font-bold text-sm"
                >
                  &times;
                </button>
              )}
            </div>

            {/* Dynamic Category Dropdown Select */}
            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="w-full sm:w-56 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 cursor-pointer focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Product Categories</option>
              {categories.map(cat => (
                <option key={cat.ID} value={cat.ID}>
                  {cat.CATEGORY_NAME}
                </option>
              ))}
            </select>

          </div>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="text-center text-slate-400 mt-10 font-medium animate-pulse">Syncing catalog inventory...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center text-slate-400 mt-10">
                <p className="font-medium">No products match your current filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map(product => {
                  const isOutOfStock = product.STOCK <= 0;
                  return (
                    <button 
                      key={product.ID}
                      onClick={() => addToCart(product)}
                      disabled={isOutOfStock}
                      className={`bg-white p-4 rounded-xl border flex flex-col items-center transition-all text-left w-full relative
                        ${isOutOfStock 
                          ? 'opacity-40 bg-slate-100 border-slate-200 cursor-not-allowed select-none' 
                          : 'border-slate-200 shadow-sm hover:border-emerald-500 hover:shadow-md active:scale-95 group'
                        }`}
                    >
                      {/* Out of Stock Visual Shield */}
                      {isOutOfStock && (
                        <span className="absolute top-2 left-2 bg-slate-700 text-white font-black text-[10px] tracking-wider uppercase px-2 py-0.5 rounded shadow-sm z-10">
                          Sold Out
                        </span>
                      )}

                      <div className="w-24 h-24 mb-3 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center">
                        <img 
                          src={`http://localhost:5000/uploads/${product.IMAGE_FILENAME}`} 
                          alt={product.PRODUCT_NAME} 
                          className={`w-full h-full object-cover mix-blend-multiply ${isOutOfStock ? 'grayscale' : ''}`} 
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/100' }} 
                        />
                      </div>
                      
                      <h3 className={`font-bold text-sm leading-tight mb-1 w-full text-center truncate px-1
                        ${isOutOfStock ? 'text-slate-400 line-through' : 'text-slate-800 group-hover:text-emerald-600'}`}>
                        {product.PRODUCT_NAME}
                      </h3>
                      
                      <div className="flex justify-between w-full mt-auto items-center pt-2 border-t border-slate-50">
                        <span className={`font-extrabold text-sm ${isOutOfStock ? 'text-slate-400' : 'text-emerald-600'}`}>
                          ${product.PRICE.toFixed(2)}
                        </span>
                        <span className={`text-[11px] font-bold ${isOutOfStock ? 'text-red-500' : 'text-slate-400'}`}>
                          Stock: {product.STOCK}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: The Shopping Cart */}
        <div className="w-1/3 bg-white flex flex-col shadow-[-10px_0_15px_-5px_rgba(0,0,0,0.05)] z-10">
          
          <div className="p-5 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-bold text-slate-800">Current Order</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <p className="font-medium">Cart is empty</p>
                <p className="text-sm">Select inventory items to build order</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.ID} className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-slate-700 text-sm">{item.PRODUCT_NAME}</span>
                    <span className="font-bold text-emerald-600 text-sm">${(item.PRICE * item.quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <button onClick={() => removeFromCart(item.ID)} className="text-xs font-bold text-red-500 hover:text-red-700 tracking-wide">REMOVE</button>
                    <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                      <button onClick={() => updateQuantity(item.ID, -1)} className="w-7 h-7 bg-white rounded shadow-sm text-slate-600 font-bold hover:bg-slate-50">-</button>
                      <span className="font-bold text-slate-800 text-sm w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.ID, 1)} className="w-7 h-7 bg-white rounded shadow-sm text-slate-600 font-bold hover:bg-slate-50">+</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-white border-t border-slate-200 shadow-[0_-10px_15px_-5px_rgba(0,0,0,0.05)]">
            {/* LOYALTY MODULE */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Customer Loyalty</label>
            <input 
              type="text" 
              placeholder="Enter Phone Number..."
              maxLength="10"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))} // Only allow numbers
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 mb-2"
            />
            
            {/* Dynamic Status Message */}
            {customerPhone.length >= 10 && customerPoints === null && (
              <div className="text-xs font-medium text-blue-600 bg-blue-50 p-2 rounded">New customer! Account will be auto-created.</div>
            )}
            
            {customerPoints !== null && (
              <div className="flex justify-between items-center bg-emerald-50 p-2 rounded border border-emerald-100">
                <span className="text-xs font-bold text-emerald-700">Points: {customerPoints}</span>
                {customerPoints >= 100 ? (
                  <button 
                    onClick={() => setApplyDiscount(!applyDiscount)}
                    className={`text-xs font-bold px-3 py-1 rounded transition-colors ${applyDiscount ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`}
                  >
                    {applyDiscount ? 'Remove -$10' : 'Redeem 100pts (-$10)'}
                  </button>
                ) : (
                  <span className="text-[10px] text-emerald-600 uppercase font-bold">Needs 100pts</span>
                )}
              </div>
            )}
          </div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-bold text-slate-400 tracking-wider">TOTAL DUE</span>
              <span className="text-3xl font-black text-emerald-600">${cartTotal.toFixed(2)}</span>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className={`w-full py-3.5 rounded-xl font-black text-md tracking-wide transition-all 
                ${cart.length === 0 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-100 active:scale-95'
                }`}
            >
              PROCESS PAYMENT
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

export default POS;