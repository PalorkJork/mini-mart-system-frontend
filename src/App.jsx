// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import POS from './pages/POS';
import Register from './pages/Register';

// --- THE FRONTEND BOUNCER ---
// This component wraps around protected pages to ensure the user is allowed in.
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // 1. If they have no badge at all, kick them back to the Login screen
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // 2. If the page requires a specific role (like Admin) and they don't match, kick them out
  if (allowedRole && role !== allowedRole) {
    // If a cashier tries to access /admin, redirect them back to their POS
    return <Navigate to={role === 'ADMIN' ? '/admin' : '/pos'} replace />;
  }

  // 3. If they pass the checks, render the page!
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTE: The Login Screen */}
        <Route path="/" element={<Login />} />
        {/* PUBLIC ROUTE: Employee Registration */}
        <Route path="/register" element={<Register />} />

        {/* PROTECTED ROUTE: Admin Dashboard */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* PROTECTED ROUTE: Cashier POS */}
        <Route 
          path="/pos" 
          element={
            <ProtectedRoute allowedRole="CASHIER">
              <POS />
            </ProtectedRoute>
          } 
        />

        
      </Routes>
    </BrowserRouter>
  );
}

export default App;