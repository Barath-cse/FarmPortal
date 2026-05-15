import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.name || !form.email || !form.password) return setError('Name, email and password are required');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="icon">🌱</div>
          <h1>Create Account</h1>
          <p>Join the Digital Farm Management Portal</p>
        </div>

        {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" name="name" placeholder="John Farmer"
              value={form.name} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" name="email" placeholder="farmer@example.com"
              value={form.email} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number (optional)</label>
            <input className="form-input" name="phone" placeholder="+91 98765 43210"
              value={form.phone} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" name="password" placeholder="Min 6 characters"
              value={form.password} onChange={handle} />
          </div>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? 'Creating account...' : '→ Create Account'}
          </button>
        </div>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
