// frontend/src/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';


function Login() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError(''); // Clear any old errors

    // Ask the Node backend for a badge
    fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Invalid credentials');
        return res.json();
      })
      .then((data) => {
        // SUCCESS! 
        // 1. Save the token and the user's role into the browser's memory
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.user.role);

        // 2. Look at their role and teleport them to the correct screen
        if (data.user.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/pos');
        }
      })
      .catch((err) => {
        console.error(err);
        setError('Incorrect username or password. Please try again.');
      });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-sm w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-600 mb-1">Mini Mart</h1>
          <p className="text-slate-500 font-medium">Employee Portal</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium mb-4 text-center border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input 
              type="text" 
              name="username" 
              value={credentials.username} 
              onChange={handleChange} 
              required 
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              name="password" 
              value={credentials.password} 
              onChange={handleChange} 
              required 
              className="w-full border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500" 
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg transition-colors mt-2"
          >
            Sign In
          </button>
        </form>
        <div className="mt-6 text-center border-t border-slate-100 pt-4">
  <p className="text-sm text-slate-500">
    Need employee access?{' '}
    <Link to="/register" className="text-emerald-600 hover:text-emerald-700 font-semibold">
      Register here
    </Link>
  </p>
</div>
      </div>
    </div>
  );
}

export default Login;