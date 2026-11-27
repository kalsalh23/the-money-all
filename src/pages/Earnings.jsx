import { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Wallet, Calendar, TrendingUp, DollarSign } from 'lucide-react'

export default function Earnings() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    supabase.from('earnings')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .then(({ data }) => {
        const earnings = data || []
        setRows(earnings)
        setTotal(earnings.reduce((a, b) => a + Number(b.amount), 0))
        setLoading(false)
      })
  }, [user])

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const todayEarnings = useMemo(() => rows.filter(r => r.date?.slice(0, 10) === today).reduce((a, b) => a + Number(b.amount), 0), [rows, today])
  
  const thisWeekEarnings = useMemo(() => {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return rows.filter(r => new Date(r.date) >= weekAgo).reduce((a, b) => a + Number(b.amount), 0)
  }, [rows])

  const thisMonthEarnings = useMemo(() => {
    const monthAgo = new Date()
    monthAgo.setMonth(monthAgo.getMonth() - 1)
    return rows.filter(r => new Date(r.date) >= monthAgo).reduce((a, b) => a + Number(b.amount), 0)
  }, [rows])

  const filteredRows = useMemo(() => {
    if (filter === 'all') return rows
    if (filter === 'today') return rows.filter(r => r.date?.slice(0, 10) === today)
    if (filter === 'week') {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return rows.filter(r => new Date(r.date) >= weekAgo)
    }
    const monthAgo = new Date()
    monthAgo.setMonth(monthAgo.getMonth() - 1)
    return rows.filter(r => new Date(r.date) >= monthAgo)
  }, [rows, filter, today])

  if (loading) return <div className="center"><div className="loading">Loading...</div></div>

  return (
    <div className="container">
      <h1>Earnings</h1>

      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="card earnings-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
            <DollarSign size={20} style={{ color: '#22c55e' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Today</span>
          </div>
          <div className="earnings-amount">${todayEarnings.toFixed(2)}</div>
        </div>
        <div className="card earnings-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
            <Calendar size={20} style={{ color: '#3b82f6' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>This Week</span>
          </div>
          <div className="earnings-amount">${thisWeekEarnings.toFixed(2)}</div>
        </div>
        <div className="card earnings-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
            <TrendingUp size={20} style={{ color: '#8b5cf6' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>This Month</span>
          </div>
          <div className="earnings-amount">${thisMonthEarnings.toFixed(2)}</div>
        </div>
        <div className="card earnings-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
            <Wallet size={20} style={{ color: '#f59e0b' }} />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>Total</span>
          </div>
          <div className="earnings-amount">${total.toFixed(2)}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['all', 'today', 'week', 'month'].map(f => (
          <button
            key={f}
            className="btn"
            style={{
              padding: '8px 16px',
              fontSize: 12,
              background: filter === f ? '#22c55e' : '#334155',
              flex: 1,
              minWidth: 80,
            }}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <h2 style={{ fontSize: 16, marginBottom: 12 }}>History ({filteredRows.length})</h2>

      {filteredRows.length === 0 ? (
        <div className="card empty">
          <Wallet size={48} style={{ marginBottom: 12, color: '#334155' }} />
          <p>No earnings records found</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filteredRows.map(r => (
            <div key={r.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <DollarSign size={18} style={{ color: '#22c55e' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>{new Date(r.date).toLocaleDateString()}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, color: '#22c55e', fontSize: 16 }}>${Number(r.amount).toFixed(2)}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Earning</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}