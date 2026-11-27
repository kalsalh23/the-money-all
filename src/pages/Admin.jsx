import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Edit, Trash2, Check, X, Loader2 } from 'lucide-react'

export default function Admin() {
  const { refreshProfile } = useAuth()
  const [tab, setTab] = useState('overview')
  const [withdrawals, setWithdrawals] = useState([])
  const [deposits, setDeposits] = useState([])
  const [plans, setPlans] = useState([])
  const [ads, setAds] = useState([])
  const [addresses, setAddresses] = useState([])
  const [stats, setStats] = useState({ users: 0, investments: 0, earnings: 0, pendingWithdrawals: 0, pendingDeposits: 0 })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(null)
  const [modal, setModal] = useState(null)
  const [formData, setFormData] = useState({})

  const load = async () => {
    setLoading(true)
    try {
      const [
        { data: w }, { data: d }, { count: uc }, { count: ic },
        { data: e }, { data: p }, { data: a }, { data: addr },
        { count: pwc }, { count: pdc }
      ] = await Promise.all([
        supabase.from('withdrawals').select('*').order('created_at', { ascending: false }),
        supabase.from('deposits').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('investments').select('*', { count: 'exact', head: true }),
        supabase.from('earnings').select('amount'),
        supabase.from('plans').select('*').order('created_at', { ascending: false }),
        supabase.from('ads').select('*').order('created_at', { ascending: false }),
        supabase.from('deposit_addresses').select('*').order('network'),
        supabase.from('withdrawals').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('deposits').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      ])
      setWithdrawals(w || [])
      setDeposits(d || [])
      setPlans(p || [])
      setAds(a || [])
      setAddresses(addr || [])
      setStats({
        users: uc || 0,
        investments: ic || 0,
        earnings: (e || []).reduce((a, b) => a + Number(b.amount), 0),
        pendingWithdrawals: pwc || 0,
        pendingDeposits: pdc || 0,
      })
    } catch (err) {
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openModal = (type, data = null) => {
    setModal({ type, data })
    if (data) {
      setFormData({ ...data })
    } else {
      setFormData({ is_active: true })
    }
  }

  const closeModal = () => { setModal(null); setFormData({}) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!modal) return
    setSaving(modal.type)
    try {
      if (modal.type === 'plan') {
        if (modal.data?.id) {
          await supabase.from('plans').update(formData).eq('id', modal.data.id)
        } else {
          await supabase.from('plans').insert(formData)
        }
      } else if (modal.type === 'ad') {
        if (modal.data?.id) {
          await supabase.from('ads').update(formData).eq('id', modal.data.id)
        } else {
          await supabase.from('ads').insert(formData)
        }
      } else if (modal.type === 'address') {
        if (modal.data?.id) {
          await supabase.from('deposit_addresses').update(formData).eq('id', modal.data.id)
        } else {
          await supabase.from('deposit_addresses').insert(formData)
        }
      }
      closeModal()
      load()
    } catch (err) {
      console.error('Save error:', err)
      alert('Error: ' + err.message)
    } finally {
      setSaving(null)
    }
  }

  const deleteItem = async (table, id) => {
    if (!confirm('Delete this item?')) return
    await supabase.from(table).delete().eq('id', id)
    load()
  }

  const approveWithdrawal = async (w) => {
    await supabase.from('withdrawals').update({ status: 'approved', processed_at: new Date().toISOString() }).eq('id', w.id)
    load()
  }

  const rejectWithdrawal = async (w) => {
    await supabase.from('withdrawals').update({ status: 'rejected', processed_at: new Date().toISOString() }).eq('id', w.id)
    const { data: prof } = await supabase.from('profiles').select('balance').eq('id', w.user_id).single()
    if (prof) await supabase.from('profiles').update({ balance: prof.balance + Number(w.amount) }).eq('id', w.user_id)
    await refreshProfile()
    load()
  }

  const confirmDeposit = async (d) => {
    await supabase.from('deposits').update({ status: 'confirmed', confirmed_at: new Date().toISOString() }).eq('id', d.id)
    const { data: prof } = await supabase.from('profiles').select('balance').eq('id', d.user_id).single()
    if (prof) await supabase.from('profiles').update({ balance: prof.balance + Number(d.amount) }).eq('id', d.user_id)
    await refreshProfile()
    load()
  }

  const rejectDeposit = async (d) => {
    await supabase.from('deposits').update({ status: 'rejected' }).eq('id', d.id)
    load()
  }

  if (loading) return <div className="center">Loading...</div>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1>Admin Dashboard</h1>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        <div><span style={{ color: '#94a3b8', fontSize: 12 }}>Total Users</span><div style={{ fontSize: 20, fontWeight: 600 }}>{stats.users}</div></div>
        <div><span style={{ color: '#94a3b8', fontSize: 12 }}>Investments</span><div style={{ fontSize: 20, fontWeight: 600 }}>{stats.investments}</div></div>
        <div><span style={{ color: '#94a3b8', fontSize: 12 }}>Earnings Paid</span><div style={{ fontSize: 20, fontWeight: 600 }}>${stats.earnings.toFixed(2)}</div></div>
        <div><span style={{ color: '#94a3b8', fontSize: 12 }}>Pending Withdrawals</span><div style={{ fontSize: 20, fontWeight: 600, color: '#f59e0b' }}>{stats.pendingWithdrawals}</div></div>
        <div><span style={{ color: '#94a3b8', fontSize: 12 }}>Pending Deposits</span><div style={{ fontSize: 20, fontWeight: 600, color: '#3b82f6' }}>{stats.pendingDeposits}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['overview', 'withdrawals', 'deposits', 'plans', 'ads', 'addresses'].map(t => (
          <button
            key={t}
            className="btn"
            style={{
              background: tab === t ? '#22c55e' : '#334155',
              padding: '8px 16px',
              fontSize: 13,
            }}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Quick Actions</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" style={{ background: '#3b82f6' }} onClick={() => openModal('plan')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Plan
            </button>
            <button className="btn" style={{ background: '#8b5cf6' }} onClick={() => openModal('ad')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Neero Card
            </button>
            <button className="btn" style={{ background: '#f59e0b' }} onClick={() => openModal('address')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Deposit Address
            </button>
          </div>
        </div>
      )}

      {tab === 'withdrawals' && (
        <div>
          {withdrawals.map(w => (
            <div key={w.id} className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>#{w.id.slice(0, 8)}</strong>
                  <span className="badge" style={{
                    background: w.status === 'pending' ? '#f59e0b' :
                                w.status === 'approved' ? '#22c55e' :
                                w.status === 'rejected' ? '#ef4444' : '#3b82f6'
                  }}>{w.status}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>${Number(w.amount).toFixed(2)} → <strong>${Number(w.net_amount).toFixed(2)}</strong></div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{w.network}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', wordBreak: 'break-all', marginTop: 8 }}>
                Address: {w.address}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                User: {w.user_id} | {new Date(w.created_at).toLocaleString()}
              </div>
              {w.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn" style={{ flex: 1 }} onClick={() => approveWithdrawal(w)}>
                    <Check size={14} style={{ marginRight: 4 }} /> Approve
                  </button>
                  <button className="btn" style={{ flex: 1, background: '#ef4444' }} onClick={() => rejectWithdrawal(w)}>
                    <X size={14} style={{ marginRight: 4 }} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
          {withdrawals.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No withdrawals</div>}
        </div>
      )}

      {tab === 'deposits' && (
        <div>
          {deposits.map(d => (
            <div key={d.id} className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>#{d.id.slice(0, 8)}</strong>
                  <span className="badge" style={{
                    background: d.status === 'pending' ? '#f59e0b' :
                                d.status === 'confirmed' ? '#22c55e' : '#ef4444'
                  }}>{d.status}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>${Number(d.amount).toFixed(2)}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{d.network}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', wordBreak: 'break-all', marginTop: 8 }}>
                TX Hash: {d.tx_hash || 'N/A'}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                User: {d.user_id} | {new Date(d.created_at).toLocaleString()}
              </div>
              {d.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn" style={{ flex: 1 }} onClick={() => confirmDeposit(d)}>
                    <Check size={14} style={{ marginRight: 4 }} /> Confirm
                  </button>
                  <button className="btn" style={{ flex: 1, background: '#ef4444' }} onClick={() => rejectDeposit(d)}>
                    <X size={14} style={{ marginRight: 4 }} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
          {deposits.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No deposits</div>}
        </div>
      )}

      {tab === 'plans' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Mining Plans</h3>
            <button className="btn" style={{ padding: '8px 16px' }} onClick={() => openModal('plan')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Plan
            </button>
          </div>
          {plans.map(p => (
            <div key={p.id} className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>{p.name}</strong>
                  <span className="badge" style={{ background: p.is_active ? '#22c55e' : '#64748b', marginLeft: 8 }}>
                    {p.is_active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: '#94a3b8' }}>
                  ${p.min_amount} • {p.daily_rate}% daily • {p.duration_days} days
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn" style={{ padding: '6px 10px', background: '#3b82f6' }} onClick={() => openModal('plan', p)}>
                    <Edit size={14} />
                  </button>
                  <button className="btn" style={{ padding: '6px 10px', background: '#ef4444' }} onClick={() => deleteItem('plans', p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {plans.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No plans</div>}
        </div>
      )}

      {tab === 'ads' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Neero Card (Homepage Ad)</h3>
            <button className="btn" style={{ padding: '8px 16px' }} onClick={() => openModal('ad')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Card
            </button>
          </div>
          {ads.map(a => (
            <div key={a.id} className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{a.title}</strong>
                  <span className="badge" style={{ background: a.is_active ? '#22c55e' : '#64748b', marginLeft: 8 }}>
                    {a.is_active ? 'Active' : 'Disabled'}
                  </span>
                  <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{a.description}</p>
                  {a.image_url && <p style={{ fontSize: 11, color: '#64748b' }}>Image: {a.image_url}</p>}
                  {a.link_url && <p style={{ fontSize: 11, color: '#3b82f6' }}>Link: {a.link_url}</p>}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn" style={{ padding: '6px 10px', background: '#3b82f6' }} onClick={() => openModal('ad', a)}>
                    <Edit size={14} />
                  </button>
                  <button className="btn" style={{ padding: '6px 10px', background: '#ef4444' }} onClick={() => deleteItem('ads', a.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {ads.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No ads configured</div>}
        </div>
      )}

      {tab === 'addresses' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Deposit Addresses</h3>
            <button className="btn" style={{ padding: '8px 16px' }} onClick={() => openModal('address')}>
              <Plus size={16} style={{ marginRight: 6 }} /> Add Address
            </button>
          </div>
          {addresses.map(a => (
            <div key={a.id} className="card" style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{a.network}</strong>
                  <span className="badge" style={{ background: a.is_active ? '#22c55e' : '#64748b', marginLeft: 8 }}>
                    {a.is_active ? 'Active' : 'Disabled'}
                  </span>
                  <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4, wordBreak: 'break-all' }}>{a.address}</p>
                  {a.note && <p style={{ fontSize: 11, color: '#64748b' }}>{a.note}</p>}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn" style={{ padding: '6px 10px', background: '#3b82f6' }} onClick={() => openModal('address', a)}>
                    <Edit size={14} />
                  </button>
                  <button className="btn" style={{ padding: '6px 10px', background: '#ef4444' }} onClick={() => deleteItem('deposit_addresses', a.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {addresses.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>No addresses configured</div>}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3>{modal.data ? 'Edit' : 'Add'} {modal.type.charAt(0).toUpperCase() + modal.type.slice(1)}</h3>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 20, cursor: 'pointer' }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              {modal.type === 'plan' && (
                <>
                  <input className="input" placeholder="Name" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  <input className="input" type="number" step="0.01" placeholder="Min Amount" value={formData.min_amount || ''} onChange={e => setFormData({ ...formData, min_amount: Number(e.target.value) })} required />
                  <input className="input" type="number" step="0.01" placeholder="Daily Rate %" value={formData.daily_rate || ''} onChange={e => setFormData({ ...formData, daily_rate: Number(e.target.value) })} required />
                  <input className="input" type="number" placeholder="Duration (days)" value={formData.duration_days || ''} onChange={e => setFormData({ ...formData, duration_days: Number(e.target.value) })} required />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                    <input type="checkbox" checked={formData.is_active !== false} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                    Active
                  </label>
                </>
              )}
              {modal.type === 'ad' && (
                <>
                  <input className="input" placeholder="Title" value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                  <textarea className="input" placeholder="Description" value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} />
                  <input className="input" placeholder="Image URL (optional)" value={formData.image_url || ''} onChange={e => setFormData({ ...formData, image_url: e.target.value })} />
                  <input className="input" placeholder="Link URL (optional)" value={formData.link_url || ''} onChange={e => setFormData({ ...formData, link_url: e.target.value })} />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                    <input type="checkbox" checked={formData.is_active !== false} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                    Active
                  </label>
                </>
              )}
              {modal.type === 'address' && (
                <>
                  <select className="input" value={formData.network || ''} onChange={e => setFormData({ ...formData, network: e.target.value })} required>
                    <option value="">Select Network</option>
                    <option value="USDT-TRC20">USDT-TRC20</option>
                    <option value="USDT-BEP20">USDT-BEP20</option>
                    <option value="USDT-ERC20">USDT-ERC20</option>
                    <option value="BTC">BTC</option>
                    <option value="BNB">BNB</option>
                  </select>
                  <input className="input" placeholder="Wallet Address" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} required />
                  <input className="input" placeholder="Note (optional)" value={formData.note || ''} onChange={e => setFormData({ ...formData, note: e.target.value })} />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                    <input type="checkbox" checked={formData.is_active !== false} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                    Active
                  </label>
                </>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button type="button" className="btn" style={{ flex: 1, background: '#334155' }} onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}