import { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatCurrency } from '../utils/format';

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [income, setIncome] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/crops'),
      api.get('/expenses'),
      api.get('/fertilizers')
    ]).then(([crops, expenses, fertilizers]) => {
      setData({ crops: crops.data, expenses: expenses.data, fertilizers: fertilizers.data });
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div> Loading reports...</div>;

  const { crops, expenses, fertilizers } = data;

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const fertCost = fertilizers.reduce((s, f) => s + (f.cost || 0), 0);
  const totalIncome = parseFloat(income) || 0;
  const profit = totalIncome - totalExpenses;

  const catBreakdown = {};
  expenses.forEach(e => { catBreakdown[e.category] = (catBreakdown[e.category] || 0) + e.amount; });

  const statusCount = {};
  crops.forEach(c => { statusCount[c.status] = (statusCount[c.status] || 0) + 1; });

  const cropFert = {};
  fertilizers.forEach(f => {
    if (!cropFert[f.cropName]) cropFert[f.cropName] = { qty: 0, cost: 0 };
    cropFert[f.cropName].qty += f.quantity;
    cropFert[f.cropName].cost += f.cost || 0;
  });

  return (
    <>
      <div className="page-header">
        <div className="page-title">📄 Farm Reports</div>
        <div className="page-subtitle">Analysis and summary of your farm performance</div>
      </div>
      <div className="page-body">

        {/* Profit Estimation */}
        <div className="report-section">
          <h2 className="section-title" style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: 16 }}>
            💹 Profit Estimation
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div className="stat-card green">
              <div className="stat-value" style={{ fontSize: '1.3rem' }}>{formatCurrency(totalExpenses)}</div>
              <div className="stat-label">Total Expenses</div>
            </div>
            <div className="stat-card blue">
              <div className="form-group">
                <div className="stat-label" style={{ marginBottom: 6 }}>Enter Total Income (₹)</div>
                <input className="form-input" type="number" placeholder="e.g. 150000"
                  value={income} onChange={e => setIncome(e.target.value)}
                  style={{ background: 'var(--bg3)', fontSize: '1rem', fontWeight: 600 }} />
              </div>
            </div>
            <div className={`stat-card ${profit >= 0 ? 'green' : 'red'}`}>
              <div className="stat-value" style={{ fontSize: '1.3rem', color: profit >= 0 ? 'var(--green2)' : 'var(--red2)' }}>
                {profit >= 0 ? '+' : ''}{formatCurrency(profit)}
              </div>
              <div className="stat-label">Net {profit >= 0 ? 'Profit' : 'Loss'}</div>
            </div>
          </div>
          {income && (
            <div className="profit-box">
              <div style={{ fontSize: '0.8rem', color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Profit = Income − Expenses
              </div>
              <div className={`profit-amount ${profit >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(totalIncome)} − {formatCurrency(totalExpenses)} = {profit >= 0 ? '+' : ''}{formatCurrency(profit)}
              </div>
            </div>
          )}
        </div>

        <div className="dashboard-grid">
          {/* Crop Report */}
          <div className="card">
            <div className="section-title">🌱 Crop Summary</div>
            <div className="bar-chart">
              {Object.entries(statusCount).map(([status, count]) => (
                <div className="bar-row" key={status}>
                  <div className="bar-label">{status}</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / crops.length) * 100}%` }}>
                      <span className="bar-value">{count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ color: 'var(--text3)', fontSize: '0.83rem' }}>Total Crops: <strong style={{ color: 'var(--text)' }}>{crops.length}</strong></div>
              <div style={{ color: 'var(--text3)', fontSize: '0.83rem' }}>Total Area: <strong style={{ color: 'var(--text)' }}>{crops.reduce((s, c) => s + c.landArea, 0).toFixed(1)} acres</strong></div>
            </div>
          </div>

          {/* Expense Report */}
          <div className="card">
            <div className="section-title">💰 Expense Breakdown</div>
            <div className="bar-chart">
              {Object.entries(catBreakdown).sort((a,b) => b[1]-a[1]).map(([cat, val]) => {
                const maxV = Math.max(...Object.values(catBreakdown), 1);
                return (
                  <div className="bar-row" key={cat}>
                    <div className="bar-label">{cat}</div>
                    <div className="bar-track">
                      <div className="bar-fill amber" style={{ width: `${(val / maxV) * 100}%` }}>
                        <span className="bar-value">{formatCurrency(val)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fertilizer Report */}
          <div className="card full">
            <div className="section-title">🌿 Fertilizer Usage by Crop</div>
            {Object.keys(cropFert).length === 0 ? (
              <div className="empty-state"><p>No fertilizer data</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Crop</th><th>Total Quantity</th><th>Total Cost</th><th>Avg Cost/Unit</th></tr></thead>
                  <tbody>
                    {Object.entries(cropFert).map(([crop, v]) => (
                      <tr key={crop}>
                        <td style={{ fontWeight: 500, color: 'var(--text)' }}>{crop}</td>
                        <td>{v.qty.toFixed(2)}</td>
                        <td style={{ color: 'var(--amber2)' }}>{formatCurrency(v.cost)}</td>
                        <td>{v.qty ? formatCurrency(v.cost / v.qty) : '—'}</td>
                      </tr>
                    ))}
                    <tr style={{ borderTop: '2px solid var(--border2)' }}>
                      <td style={{ fontWeight: 700, color: 'var(--text)' }}>Total</td>
                      <td style={{ fontWeight: 700 }}>{fertilizers.reduce((s, f) => s + f.quantity, 0).toFixed(2)}</td>
                      <td style={{ fontWeight: 700, color: 'var(--amber2)' }}>{formatCurrency(fertCost)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
