import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navItems = [
  { path: '/', icon: '🌾', label: 'Dashboard', end: true },
  { path: '/crops', icon: '🌱', label: 'Crop Records' },
  { path: '/expenses', icon: '💰', label: 'Expenses' },
  { path: '/fertilizers', icon: '🌿', label: 'Fertilizer Logs' },
  { path: '/market', icon: '📊', label: 'Market Prices' },
  { path: '/reports', icon: '📄', label: 'Reports' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>🌾</div>
          <h1>FarmPortal</h1>
          <span>Digital Farm Management</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{initials}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role || 'Farmer'}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>⬡ Sign Out</button>
        </div>
      </aside>

      <div className="main-content">
        {/* Mobile header */}
        <div style={{
          display: 'none',
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg2)',
          position: 'sticky', top: 0, zIndex: 50
        }} id="mobile-header">
          <button
            onClick={() => setSidebarOpen(true)}
            style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: '1.3rem', cursor: 'pointer' }}
          >☰</button>
          <span style={{ fontFamily: 'var(--font-display)', color: 'var(--green2)', fontWeight: 600 }}>🌾 FarmPortal</span>
          <div style={{ width: 24 }} />
        </div>

        <Outlet />
      </div>

      <style>{`
        @media (max-width: 900px) {
          #mobile-header { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
