import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTenants, createTenant, updateTenant, deleteTenant, getTenantHistory} from '../services/api';

function TenantModal({ tenant, onClose, onSaved }) {
  const [form, setForm] = useState({ name: tenant?.name || '', meter_number: tenant?.meter_number || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
 

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.meter_number.trim()) {
      setError('All fields are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (tenant) {
        await updateTenant(tenant.id, form);
      } else {
        await createTenant(form);
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };



  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{tenant ? 'Edit Tenant' : 'Add New Tenant'}</div>
        {error && <div className="alert alert-error">⚠ {error}</div>}
        <div className="form-group">
          <label>Full Name</label>
          <input
            placeholder="e.g. Juan Dela Cruz"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>
        <div className="form-group">
          <label>Meter Number</label>
          <input
            placeholder="e.g. MTR-001"
            value={form.meter_number}
            onChange={(e) => setForm((f) => ({ ...f, meter_number: e.target.value }))}
          />
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving…' : tenant ? 'Save Changes' : 'Add Tenant'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();
   const [selectedTenant, setSelectedTenant] = useState(null);
  const [history, setHistory] = useState([]);

  const load = useCallback(() => {
    setLoading(true);
    getTenants(search)
      .then(r => setTenants(r.results || r))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tenant? This will remove all their billing data.')) return;
    setDeleting(id);
    await deleteTenant(id);
    load();
    setDeleting(null);
  };


  const handleViewHistory = async (tenant) => {
  setSelectedTenant(tenant);

  try {
    const res = await getTenantHistory(tenant.id);
    setHistory(res);
  } catch (err) {
    console.error(err);
    setHistory([]);
  }
};

  return (
    <>
      {modal !== null && (
        <TenantModal
          tenant={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={load}
        />
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Tenants</div>
          <div className="page-subtitle">Manage all boarding house tenants</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>
          + Add Tenant
        </button>
      </div>

      <div className="card">
        <div className="filter-bar" style={{ marginBottom: 16 }}>
          <div className="search-wrap" style={{ flex: 1, maxWidth: 320 }}>
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search by name or meter number…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'DM Mono, monospace' }}>
            {tenants.length} tenant{tenants.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="loading">Loading tenants…</div>
        ) : tenants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <p>{search ? 'No tenants match your search.' : 'No tenants yet. Add your first tenant.'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Meter Number</th>
                  <th>Since</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t, i) => (
                  <tr key={t.id}>
                    <td className="td-muted">{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{t.name}</td>
                    <td className="td-mono" style={{ color: 'var(--accent)' }}>{t.meter_number}</td>
                    <td className="td-muted">{new Date(t.created_at).toLocaleDateString('en-PH')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {/* <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate(`/tenants/${t.id}/history`)}
                        >📋 History</button> */}

                        <button onClick={() => handleViewHistory(t)}>
                        📋 History
                      </button>

                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setModal(t)}
                        >✏️ Edit</button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(t.id)}
                          disabled={deleting === t.id}
                        >🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {selectedTenant && (
            <div className="card">
              <h3>{selectedTenant.name} History</h3>

              {history.length === 0 ? (
                <p>No history available.</p>
              ) : (
                history.map((h, i) => (
                  <div key={i}>
                    <b>{h.month}</b> - ₱{h.amount} - {h.status}
                  </div>
                ))
              )}
            </div>
)}
          </div>
        )}
      </div>
    </>
  );
}