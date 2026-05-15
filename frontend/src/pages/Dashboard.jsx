import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatCurrency } from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/dashboard').then(res => { setData(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div> Loading dashboard...</div>;

  const summary = data?.summary || {};
  const catBreakdown = data?.categoryBreakdown || {};
  const monthly = data?.monthlyExpenses || {};
  const latestMarket = data?.latestMarket || [];
  const recentCrops = data?.recentCrops || [];

  const maxCat = Math.max(...Object.values(catBreakdown), 1);
  const maxMon = Math.max(...Object.values(monthly), 1);

  const statusBadge = s => {
    const map = { planted: 'badge-blue', growing: 'badge-green', harvested: 'badge-amber', failed: 'badge-red' };
    return map[s] || 'badge-muted';
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</div>
        <div className="page-subtitle">Here's an overview of your farm activities</div>
      </div>
      <div className="page-body">

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 24 }}>
          <div className="stat-grid" style={{ margin: 0 }}>
            <div className="stat-card green">
              <div className="stat-icon">🌱</div>
              <div className="stat-value">{summary.totalCrops || 0}</div>
              <div className="stat-label">Total Crops</div>
            </div>
            <div className="stat-card blue">
              <div className="stat-icon">🌿</div>
              <div className="stat-value">{summary.activeCrops || 0}</div>
              <div className="stat-label">Active Crops</div>
            </div>
            <div className="stat-card amber">
              <div className="stat-icon">💰</div>
              <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(summary.totalExpenses)}</div>
              <div className="stat-label">Total Expenses</div>
            </div>
            <div className="stat-card green">
              <div className="stat-icon">🌿</div>
              <div className="stat-value">{summary.totalFertilizerRecords || 0}</div>
              <div className="stat-label">Fertilizer Logs</div>
            </div>
          </div>

          <div className="card weather-card" style={{ background: 'linear-gradient(135deg, var(--surface), var(--bg3))', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text3)', textTransform: 'uppercase' }}>Local Weather</span>
              <span className="badge badge-green">Good for Planting</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
              <div style={{ fontSize: '2.5rem' }}>☀️</div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>32°C</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text2)' }}>Sunny, 12% Humidity</div>
              </div>
            </div>
            <div style={{ marginTop: 15, fontSize: '0.75rem', color: 'var(--text3)' }}>
              📍 Pune, Maharashtra • Updated 10m ago
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Recent Crops */}
          <div className="card">
            <div className="section-title">🌱 Recent Crops</div>
            {recentCrops.length === 0 ? (
              <div className="empty-state"><p>No crops added yet</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Crop</th><th>Season</th><th>Status</th></tr></thead>
                  <tbody>
                    {recentCrops.map(c => (
                      <tr key={c._id}>
                        <td>{c.cropName}</td>
                        <td>{c.season}</td>
                        <td><span className={`badge ${statusBadge(c.status)}`}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Latest Market Prices */}
          <div className="card">
            <div className="section-title">📊 Latest Market Prices</div>
            {latestMarket.length === 0 ? (
              <div className="empty-state"><p>No market prices added yet</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Crop</th><th>Price/kg</th><th>Market</th></tr></thead>
                  <tbody>
                    {latestMarket.map(m => (
                      <tr key={m._id}>
                        <td>{m.cropName}</td>
                        <td>₹{m.pricePerKg}</td>
                        <td>{m.marketName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Expense by Category */}
          <div className="card">
            <div className="section-title">💰 Expense by Category</div>
            {Object.keys(catBreakdown).length === 0 ? (
              <div className="empty-state"><p>No expenses recorded yet</p></div>
            ) : (
              <div className="bar-chart">
                {Object.entries(catBreakdown).sort((a,b) => b[1]-a[1]).map(([cat, val]) => (
                  <div className="bar-row" key={cat}>
                    <div className="bar-label">{cat}</div>
                    <div className="bar-track">
                      <div className="bar-fill amber" style={{ width: `${(val / maxCat) * 100}%` }}>
                        <span className="bar-value">₹{val.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly Expenses */}
          <div className="card">
            <div className="section-title">📅 Monthly Expenses (Last 6 Months)</div>
            {Object.keys(monthly).length === 0 ? (
              <div className="empty-state"><p>No monthly data yet</p></div>
            ) : (
              <div className="bar-chart">
                    {Object.entries(monthly).map(([mon, val]) => (
                  <div className="bar-row" key={mon}>
                    <div className="bar-label">{mon}</div>
                    <div className="bar-track">
                      <div className="bar-fill blue" style={{ width: `${(val / maxMon) * 100}%` }}>
                        <span className="bar-value">{formatCurrency(val)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
