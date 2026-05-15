import { useState, useEffect } from 'react';
import api from '../api/axios';
import { formatDate } from '../utils/format';

const STATUSES = ['planted', 'growing', 'harvested', 'failed'];
const SEASONS = ['Kharif', 'Rabi', 'Zaid', 'Year-round'];

const empty = { cropName: '', cropType: '', season: 'Kharif', landArea: '', plantingDate: '', harvestDate: '', expectedYield: '', status: 'planted' };

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () => api.get('/crops').then(r => { setCrops(r.data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setModal(true); };
  const openEdit = (c) => {
    setEditing(c._id);
    setForm({
      cropName: c.cropName, cropType: c.cropType || '', season: c.season,
      landArea: c.landArea, plantingDate: c.plantingDate?.slice(0,10) || '',
      harvestDate: c.harvestDate?.slice(0,10) || '', expectedYield: c.expectedYield || '', status: c.status
    });
    setError(''); setModal(true);
  };

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.cropName || !form.season || !form.landArea || !form.plantingDate)
      return setError('Crop name, season, land area and planting date are required');
    try {
      if (editing) await api.put(`/crops/${editing}`, form);
      else await api.post('/crops', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving crop'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this crop record?')) return;
    await api.delete(`/crops/${id}`); load();
  };

  const statusBadge = s => ({ planted: 'badge-blue', growing: 'badge-green', harvested: 'badge-amber', failed: 'badge-red' }[s] || 'badge-muted');

  const filtered = crops.filter(c =>
    c.cropName.toLowerCase().includes(search.toLowerCase()) ||
    c.season.toLowerCase().includes(search.toLowerCase()) ||
    c.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div className="page-title">🌱 Crop Records</div>
        <div className="page-subtitle">Manage your farming cycles and crop details</div>
      </div>
      <div className="page-body">
        <div className="top-bar">
          <input className="form-input" style={{ maxWidth: 260 }} placeholder="🔍 Search crops..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Crop</button>
        </div>

        <div className="card">
          {loading ? <div className="loading"><div className="spinner"></div></div> :
            filtered.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🌱</div>
                <p>{search ? 'No crops match your search' : 'No crops added yet. Add your first crop!'}</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Crop Name</th><th>Type</th><th>Season</th><th>Land Area</th><th>Planted</th><th>Harvest</th><th>Yield (kg)</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map(c => (
                      <tr key={c._id}>
                        <td style={{ fontWeight: 500, color: 'var(--text)' }}>{c.cropName}</td>
                        <td>{c.cropType || '—'}</td>
                        <td>{c.season}</td>
                        <td>{c.landArea} acres</td>
                        <td>{formatDate(c.plantingDate)}</td>
                        <td>{formatDate(c.harvestDate)}</td>
                        <td>{c.expectedYield || '—'}</td>
                        <td><span className={`badge ${statusBadge(c.status)}`}>{c.status}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => remove(c._id)}>🗑️</button>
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
              <div className="modal-title">{editing ? 'Edit Crop' : 'Add New Crop'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Crop Name *</label>
                <input className="form-input" name="cropName" placeholder="e.g. Wheat" value={form.cropName} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Crop Type</label>
                <input className="form-input" name="cropType" placeholder="e.g. Cereal" value={form.cropType} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Season *</label>
                <select className="form-select" name="season" value={form.season} onChange={handle}>
                  {SEASONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Land Area (acres) *</label>
                <input className="form-input" type="number" name="landArea" placeholder="2.5" value={form.landArea} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Planting Date *</label>
                <input className="form-input" type="date" name="plantingDate" value={form.plantingDate} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Harvest Date</label>
                <input className="form-input" type="date" name="harvestDate" value={form.harvestDate} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Yield (kg)</label>
                <input className="form-input" type="number" name="expectedYield" placeholder="500" value={form.expectedYield} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" name="status" value={form.status} onChange={handle}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit}>{editing ? 'Update Crop' : 'Add Crop'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
