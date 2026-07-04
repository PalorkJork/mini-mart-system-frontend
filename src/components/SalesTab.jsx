// frontend/src/components/SalesTab.jsx
import { useState, useEffect } from 'react';

function SalesTab({ authHeader }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all'); // 'all', 'week', 'month'

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [receiptItems, setReceiptItems] = useState([]);
  const [loadingReceipt, setLoadingReceipt] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/sales', { headers: authHeader })
      .then(res => res.json())
      .then(data => {
        setSales(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, [authHeader]);

  // --- FILTERING LOGIC ---
  const filteredSales = sales.filter(sale => {
    if (timeFilter === 'all') return true;
    
    const saleDate = new Date(sale.SALE_DATE);
    const now = new Date();
    
    if (timeFilter === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(now.getDate() - 7);
      return saleDate >= oneWeekAgo;
    }
    
    if (timeFilter === 'month') {
      return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  // Calculate totals for the report preview
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.TOTAL_AMOUNT, 0);

  // --- MODAL LOGIC ---
  const openReceiptModal = (sale) => {
    setSelectedSale(sale);
    setIsModalOpen(true);
    setLoadingReceipt(true);
    setReceiptItems([]);

    fetch(`http://localhost:5000/api/sales/${sale.SALE_ID}/items`, { headers: authHeader })
      .then(res => res.json())
      .then(data => {
        setReceiptItems(data);
        setLoadingReceipt(false);
      })
      .catch(err => console.error("Failed to load receipt items", err));
  };

  return (
    <div className="space-y-6">
      
      {/* Analytics Preview Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex justify-between items-center">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">Report Period Revenue</p>
          <h3 className="text-3xl font-bold text-emerald-600">${totalRevenue.toFixed(2)}</h3>
          <p className="text-xs text-slate-400 mt-1">Based on {filteredSales.length} transactions</p>
        </div>
        
        <select 
          value={timeFilter} 
          onChange={(e) => setTimeFilter(e.target.value)}
          className="border border-slate-300 rounded-lg p-2.5 text-sm font-medium text-slate-700 bg-slate-50 cursor-pointer focus:outline-none focus:border-emerald-500 shadow-sm"
        >
          <option value="all">All Time History</option>
          <option value="week">Past 7 Days</option>
          <option value="month">This Month</option>
        </select>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-bold text-slate-700">Transaction Logs</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-sm border-b border-slate-200">
                <th className="p-4 font-semibold">Receipt ID</th>
                <th className="p-4 font-semibold">Date & Time</th>
                <th className="p-4 font-semibold">Cashier</th>
                <th className="p-4 font-semibold text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" className="p-8 text-center text-slate-500">Loading sales...</td></tr>
              ) : filteredSales.length === 0 ? (
                <tr><td colSpan="4" className="p-8 text-center text-slate-500">No transactions found for this period.</td></tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr 
                    key={sale.SALE_ID} 
                    onDoubleClick={() => openReceiptModal(sale)}
                    className="border-b border-slate-100 hover:bg-emerald-50/50 transition-colors cursor-pointer"
                    title="Double-click to view receipt"
                  >
                    <td className="p-4 font-medium text-slate-700">#{sale.SALE_ID}</td>
                    <td className="p-4 text-slate-600">{new Date(sale.SALE_DATE).toLocaleString()}</td>
                    <td className="p-4 text-slate-600">
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                        {sale.CASHIER_NAME}
                      </span>
                    </td>
                    <td className="p-4 text-right font-bold text-emerald-600">${sale.TOTAL_AMOUNT.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {isModalOpen && selectedSale && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Receipt Header */}
            <div className="p-6 border-b border-dashed border-slate-300 text-center bg-slate-50">
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">MINI MART</h2>
              <p className="text-sm text-slate-500 mt-1">Receipt #{selectedSale.SALE_ID}</p>
              <p className="text-xs text-slate-400">{new Date(selectedSale.SALE_DATE).toLocaleString()}</p>
              <p className="text-xs text-slate-400 mt-1">Cashier: {selectedSale.CASHIER_NAME.toUpperCase()}</p>
            </div>

            {/* Receipt Body (Items) */}
            <div className="p-6 flex-1 overflow-y-auto max-h-[50vh]">
              {loadingReceipt ? (
                <div className="text-center text-slate-400 text-sm py-4">Fetching items...</div>
              ) : (
                <table className="w-full text-sm text-slate-700">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left pb-2 font-semibold">Item</th>
                      <th className="text-center pb-2 font-semibold">Qty</th>
                      <th className="text-right pb-2 font-semibold">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receiptItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 font-medium">{item.PRODUCT_NAME}</td>
                        <td className="py-2 text-center">{item.QUANTITY}</td>
                        <td className="py-2 text-right">${(item.PRICE_AT_TIME * item.QUANTITY).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Receipt Footer */}
            <div className="p-6 border-t border-dashed border-slate-300 bg-slate-50">
              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold text-slate-700">TOTAL</span>
                <span className="text-2xl font-black text-emerald-600">${selectedSale.TOTAL_AMOUNT.toFixed(2)}</span>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-colors"
              >
                Close Receipt
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default SalesTab;