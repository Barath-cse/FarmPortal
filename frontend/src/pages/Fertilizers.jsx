import { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatDate, formatCurrency } from '../utils/format';

const empty = { cropName: '', fertilizerName: '', quantity: '', unit: 'kg', cost: '', dateUsed: new Date().toISOString().slice(0,10), notes: '' };

export default function Fertilizers() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const load = () => api.get('/fertilizers').then(r => { setRecords(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (r) => {
    setEditing(r._id);
    setForm({ cropName: r.cropName, fertilizerName: r.fertilizerName, quantity: r.quantity, unit: r.unit, cost: r.cost, dateUsed: r.dateUsed?.slice(0,10) || '', notes: r.notes || '' });
    setError(''); setModal(true);
  };

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.cropName || !form.fertilizerName || !form.quantity || !form.dateUsed)
      return setError('Crop name, fertilizer name, quantity and date are required');
    try {
      if (editing) await api.put(`/fertilizers/${editing}`, form);
      else await api.post('/fertilizers', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving record'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this fertilizer log?')) return;
    await api.delete(`/fertilizers/${id}`); load();
  };

  const totalCost = records.reduce((s, r) => s + (r.cost || 0), 0);
  const totalQty = records.reduce((s, r) => s + (r.quantity || 0), 0);

  return (
    <>
      <div className="page-header">
        <div className="page-title">🌿 Fertilizer Logs</div>
        <div className="page-subtitle">Track fertilizer usage and application history</div>
      </div>
      <div className="page-body">
        <div className="stat-grid" style={{ marginBottom: 20 }}>
          <div className="stat-card green">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{records.length}</div>
            <div className="stat-label">Total Records</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-icon">💰</div>
            <div className="stat-value">{formatCurrency(totalCost)}</div>
            <div className="stat-label">Total Cost</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-icon">⚖️</div>
            <div className="stat-value">{totalQty.toFixed(1)}</div>
            <div className="stat-label">Total Qty Used</div>
          </div>
        </div>

        <div className="top-bar">
          <div />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Fertilizer Log</button>
        </div>

        <div className="card">
          {loading ? <div className="loading"><div className="spinner"></div></div> :
            records.length === 0 ? (
              <div className="empty-state"><div className="icon">🌿</div><p>No fertilizer logs yet</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Crop</th><th>Fertilizer</th><th>Quantity</th><th>Cost</th><th>Date Applied</th><th>Notes</th><th>Actions</th></tr></thead>
                  <tbody>
                    {records.map(r => (
                      <tr key={r._id}>
                        <td style={{ fontWeight: 500, color: 'var(--text)' }}>{r.cropName}</td>
                        <td>{r.fertilizerName}</td>
                        <td>{r.quantity} {r.unit}</td>
                        <td>{r.cost ? formatCurrency(r.cost) : '—'}</td>
                        <td>{formatDate(r.dateUsed)}</td>
                        <td>{r.notes || '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => remove(r._id)}>🗑️</button>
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
              <div className="modal-title">{editing ? 'Edit Fertilizer Log' : 'Add Fertilizer Log'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Crop Name *</label>
                <input className="form-input" name="cropName" placeholder="e.g. Wheat" value={form.cropName} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Fertilizer Name *</label>
                <input className="form-input" name="fertilizerName" placeholder="e.g. Urea" value={form.fertilizerName} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input className="form-input" type="number" name="quantity" placeholder="50" value={form.quantity} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select className="form-select" name="unit" value={form.unit} onChange={handle}>
                  {['kg', 'g', 'litre', 'ml', 'bags'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cost (₹)</label>
                <input className="form-input" type="number" name="cost" placeholder="800" value={form.cost} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Date Applied *</label>
                <input className="form-input" type="date" name="dateUsed" value={form.dateUsed} onChange={handle} />
              </div>
              <div className="form-group full">
                <label className="form-label">Notes</label>
                <textarea className="form-textarea" name="notes" placeholder="Application method, observations..." value={form.notes} onChange={handle} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit}>{editing ? 'Update Log' : 'Add Log'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
