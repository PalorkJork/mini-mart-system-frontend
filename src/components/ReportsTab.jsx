// frontend/src/components/ReportsTab.jsx
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function ReportsTab({ authHeader }) {
  const [lowStock, setLowStock] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modern Color Palette for the Charts
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/reports/low-stock', { headers: authHeader }).then(res => res.json()),
      fetch('http://localhost:5000/api/reports/revenue', { headers: authHeader }).then(res => res.json())
    ])
    .then(([stockData, revenueData]) => {
      setLowStock(stockData);
      setRevenue(revenueData);
      setLoading(false);
    })
    .catch(err => console.error("Error fetching reports:", err));
  }, [authHeader]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-medium animate-pulse">Generating Oracle Visualizations...</div>;
  }

  // Calculate Total Revenue for the center of the Donut Chart
  const totalRevenue = revenue.reduce((sum, item) => sum + (item.TOTAL_REVENUE || 0), 0);

  const handleDownloadPDF = async () => {
    try {
      // We use standard fetch, but tell it we are expecting a "blob" (binary file) back, not JSON
      const response = await fetch('http://localhost:5000/api/reports/export/pdf', {
        headers: authHeader,
      });
      
      if (!response.ok) throw new Error('Failed to generate PDF');
      
      const blob = await response.blob();
      
      // Create a temporary invisible link in the browser to trigger the download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Mini_Mart_Executive_Report.pdf');
      document.body.appendChild(link);
      link.click();
      
      // Clean up the temporary link
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Error downloading the PDF report.');
    }
  };

  const handlePreviewPDF = async () => {
    try {
      // Fetch the exact same PDF from the backend
      const response = await fetch('http://localhost:5000/api/reports/export/pdf', {
        headers: authHeader,
      });
      
      if (!response.ok) throw new Error('Failed to generate PDF');
      
      const blob = await response.blob();
      
      // Create a temporary URL for the PDF data
      const url = window.URL.createObjectURL(blob);
      
      // Open that URL in a brand new browser tab!
      window.open(url, '_blank');
      
    } catch (err) {
      console.error(err);
      alert('Error previewing the PDF report.');
    }
  };

  return (
    <div className="space-y-6">

{/* NEW DASHBOARD HEADER WITH PREVIEW & EXPORT BUTTONS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Analytics Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Live data powered by Oracle Database</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          {/* BUTTON 1: PREVIEW IN BROWSER */}
          <button 
            onClick={handlePreviewPDF}
            className="flex-1 md:flex-none bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold py-2.5 px-5 rounded-xl transition-all border border-emerald-200 active:scale-95 flex items-center justify-center gap-2"
          >
            {/* Eye Icon */}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
            </svg>
            Preview Report
          </button>

          {/* BUTTON 2: DOWNLOAD FILE */}
          <button 
            onClick={handleDownloadPDF}
            className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-5 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
            {/* Download Icon */}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
            </svg>
            Download
          </button>
        </div>
      </div>
      
      {/* Top Row: The Donut Chart (Category Revenue) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden p-6 flex flex-col md:flex-row items-center gap-8">
        <div className="w-full md:w-1/3">
          <h2 className="text-lg font-bold text-slate-800">Revenue by Category</h2>
          <p className="text-sm text-slate-500 mb-6">Powered by VW_CATEGORY_REVENUE</p>
          <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Total Sales</p>
            <p className="text-3xl font-black text-emerald-700">${totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        
        <div className="w-full md:w-2/3 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={revenue}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={110}
                paddingAngle={5}
                dataKey="TOTAL_REVENUE"
                nameKey="CATEGORY_NAME"
              >
                {revenue.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => `$${value.toFixed(2)}`}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: The Bar Chart (Low Stock Alerts) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden p-6">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-lg font-bold text-red-600">Critical Stock Levels</h2>
            <p className="text-sm text-slate-500">Powered by VW_LOW_STOCK_REPORT</p>
          </div>
          <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            {lowStock.length} Items Need Restocking
          </span>
        </div>

        {lowStock.length === 0 ? (
          <div className="h-48 flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <p className="text-emerald-600 font-bold">Inventory is fully stocked!</p>
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lowStock} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="PRODUCT_NAME" tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="CURRENT_STOCK" name="Units Left" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  );
}

export default ReportsTab;