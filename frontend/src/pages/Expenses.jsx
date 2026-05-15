import { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatDate, formatCurrency } from '../utils/format';

const CATEGORIES = ['Seeds', 'Fertilizers', 'Labor', 'Equipment', 'Irrigation', 'Transportation', 'Other'];
const empty = { title: '', category: 'Seeds', amount: '', date: new Date().toISOString().slice(0,10), description: '' };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  const load = () => api.get('/expenses').then(r => { setExpenses(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (e) => {
    setEditing(e._id);
    setForm({
      title: e.title, category: e.category, amount: e.amount,
      date: e.date?.slice(0, 10) || '', description: e.description || ''
    });
    setError(''); setModal(true);
  };

  const submit = async () => {
    if (!form.title || !form.amount || !form.date) return setError('Title, amount and date are required');
    try {
      if (editing) await api.put(`/expenses/${editing}`, form);
      else await api.post('/expenses', form);
      setModal(false); setForm(empty); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving expense'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await api.delete(`/expenses/${id}`); load();
  };

  const catBadge = c => ({
    Seeds: 'badge-green', Fertilizers: 'badge-green', Labor: 'badge-amber',
    Equipment: 'badge-blue', Irrigation: 'badge-blue', Transportation: 'badge-muted', Other: 'badge-muted'
  }[c] || 'badge-muted');

  const filtered = filter ? expenses.filter(e => e.category === filter) : expenses;
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <div className="page-header">
        <div className="page-title">💰 Expense Tracking</div>
        <div className="page-subtitle">Monitor all your farm-related expenditures</div>
      </div>
      <div className="page-body">

        <div className="stat-grid" style={{ marginBottom: 20 }}>
          <div className="stat-card amber">
            <div className="stat-icon">💰</div>
            <div className="stat-value">{formatCurrency(total)}</div>
            <div className="stat-label">{filter ? `${filter} Total` : 'Total Expenses'}</div>
          </div>
          {CATEGORIES.slice(0,3).map(cat => {
            const catTotal = expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
            return (
              <div className="stat-card green" key={cat}>
                <div className="stat-value" style={{ fontSize: '1.4rem' }}>{formatCurrency(catTotal)}</div>
                <div className="stat-label">{cat}</div>
              </div>
            );
          })}
        </div>

        <div className="top-bar">
          <select className="form-select" style={{ maxWidth: 200 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Expense</button>
        </div>

        <div className="card">
          {loading ? <div className="loading"><div className="spinner"></div></div> :
            filtered.length === 0 ? (
              <div className="empty-state"><div className="icon">💰</div><p>No expenses recorded yet</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Title</th><th>Category</th><th>Amount</th><th>Date</th><th>Description</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filtered.map(e => (
                      <tr key={e._id}>
                        <td style={{ fontWeight: 500, color: 'var(--text)' }}>{e.title}</td>
                        <td><span className={`badge ${catBadge(e.category)}`}>{e.category}</span></td>
                        <td style={{ color: 'var(--amber2)', fontWeight: 600 }}>{formatCurrency(e.amount)}</td>
                        <td>{formatDate(e.date)}</td>
                        <td>{e.description || '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(e)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => remove(e._id)}>🗑️</button>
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
              <div className="modal-title">{editing ? 'Edit Expense' : 'Add Expense'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label">Expense Title *</label>
                <input className="form-input" name="title" placeholder="e.g. Wheat seeds purchase" value={form.title} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-select" name="category" value={form.category} onChange={handle}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Amount (₹) *</label>
                <input className="form-input" type="number" name="amount" placeholder="1500" value={form.amount} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input className="form-input" type="date" name="date" value={form.date} onChange={handle} />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" name="description" placeholder="Additional notes..." value={form.description} onChange={handle} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit}>{editing ? 'Update Expense' : 'Add Expense'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
