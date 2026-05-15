import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.email || !form.password) return setError('Please fill in all fields');
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = e => { if (e.key === 'Enter') submit(); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="icon">🌾</div>
          <h1>FarmPortal</h1>
          <p>Digital Farm Management System</p>
        </div>

        {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" name="email" placeholder="farmer@example.com"
              value={form.email} onChange={handle} onKeyDown={handleKey} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" name="password" placeholder="Enter password"
              value={form.password} onChange={handle} onKeyDown={handleKey} />
          </div>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? 'Signing in...' : '→ Sign In'}
          </button>
        </div>

        <div className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}
