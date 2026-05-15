import { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatDate, formatCurrency } from '../utils/format';

const empty = { cropName: '', pricePerKg: '', marketName: '', location: '', updatedDate: new Date().toISOString().slice(0,10) };

export default function Market() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () => api.get('/market').then(r => { setPrices(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (p) => {
    setEditing(p._id);
    setForm({
      cropName: p.cropName, pricePerKg: p.pricePerKg,
      marketName: p.marketName, location: p.location || '',
      updatedDate: p.updatedDate?.slice(0, 10) || ''
    });
    setError(''); setModal(true);
  };

  const submit = async () => {
    if (!form.cropName || !form.pricePerKg || !form.marketName) return setError('Crop name, price and market name are required');
    try {
      if (editing) await api.put(`/market/${editing}`, form);
      else await api.post('/market', form);
      setModal(false); setForm(empty); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving price'); }
  };

  const remove = async (id) => {
    if (!confirm('Remove this price record?')) return;
    await api.delete(`/market/${id}`); load();
  };

  const filtered = prices.filter(p =>
    p.cropName.toLowerCase().includes(search.toLowerCase()) ||
    p.marketName.toLowerCase().includes(search.toLowerCase()) ||
    (p.location || '').toLowerCase().includes(search.toLowerCase())
  );

  const avgPrice = prices.length ? (prices.reduce((s, p) => s + p.pricePerKg, 0) / prices.length).toFixed(2) : 0;
  const maxPrice = prices.length ? Math.max(...prices.map(p => p.pricePerKg)) : 0;
  const minPrice = prices.length ? Math.min(...prices.map(p => p.pricePerKg)) : 0;

  return (
    <>
      <div className="page-header">
        <div className="page-title">📊 Market Prices</div>
        <div className="page-subtitle">Monitor current crop selling prices and market trends</div>
      </div>
      <div className="page-body">
        <div className="stat-grid" style={{ marginBottom: 20 }}>
          <div className="stat-card green">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{prices.length}</div>
            <div className="stat-label">Price Records</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">📈</div>
            <div className="stat-value">{formatCurrency(maxPrice)}</div>
            <div className="stat-label">Highest Price/kg</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-icon">📉</div>
            <div className="stat-value">{formatCurrency(minPrice)}</div>
            <div className="stat-label">Lowest Price/kg</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-icon">⚖️</div>
            <div className="stat-value">{formatCurrency(avgPrice)}</div>
            <div className="stat-label">Average Price/kg</div>
          </div>
        </div>

        <div className="top-bar">
          <input className="form-input" style={{ maxWidth: 260 }} placeholder="🔍 Search by crop or market..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Price</button>
        </div>

        <div className="card">
          {loading ? <div className="loading"><div className="spinner"></div></div> :
            filtered.length === 0 ? (
              <div className="empty-state"><div className="icon">📊</div><p>No market prices recorded yet</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Crop Name</th><th>Price / kg</th><th>Market</th><th>Location</th><th>Date Updated</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 500, color: 'var(--text)' }}>{p.cropName}</td>
                        <td style={{ color: 'var(--green2)', fontWeight: 600 }}>{formatCurrency(p.pricePerKg)}</td>
                        <td>{p.marketName}</td>
                        <td>{p.location || '—'}</td>
                        <td>{formatDate(p.updatedDate)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => remove(p._id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Market Price' : 'Add Market Price'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Crop Name *</label>
                <input className="form-input" name="cropName" placeholder="e.g. Rice" value={form.cropName} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Price per kg (₹) *</label>
                <input className="form-input" type="number" name="pricePerKg" placeholder="45" value={form.pricePerKg} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Market Name *</label>
                <input className="form-input" name="marketName" placeholder="e.g. APMC Pune" value={form.marketName} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" name="location" placeholder="e.g. Pune, Maharashtra" value={form.location} onChange={handle} />
              </div>
              <div className="form-group full">
                <label className="form-label">Date Updated</label>
                <input className="form-input" type="date" name="updatedDate" value={form.updatedDate} onChange={handle} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit}>{editing ? 'Update Price' : 'Add Price'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
