import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { AlertCircle, CheckCircle, Info, TrendingUp } from 'lucide-react'

export default function Invest() {
  const { user, refreshProfile } = useAuth()
  const [plans, setPlans] = useState([])
  const [planId, setPlanId] = useState('')
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)
  const [balance, setBalance] = useState(0)

  useEffect(() => {
    supabase.from('plans').select('*').eq('is_active', true).order('min_amount').then(({ data }) => setPlans(data || []))
    supabase.from('profiles').select('balance').eq('id', user.id).single().then(({ data }) => setBalance(data?.balance || 0))
  }, [user])

  const plan = plans.find(p => p.id === planId)
  const amt = Number(amount) || 0
  const canSubmit = plan && amt >= plan.min_amount && amt <= balance && !submitting

  const submit = async (e) => {
    e.preventDefault()
    if (!plan) { setMsg({ type: 'error', text: 'Please select a plan' }); return }
    if (amt < plan.min_amount) { setMsg({ type: 'error', text: `Minimum investment is $${plan.min_amount}` }); return }
    if (amt > balance) { setMsg({ type: 'error', text: 'Insufficient balance' }); return }

    setSubmitting(true)
    setMsg({ type: '', text: '' })

    try {
      const start = new Date()
      const end = new Date(start.getTime() + plan.duration_days * 86400000)

      await supabase.from('investments').insert({
        user_id: user.id,
        plan_id: plan.id,
        amount: amt,
        start_date: start.toISOString(),
        end_date: end.toISOString(),
        status: 'active'
      })

      await supabase.from('profiles').update({ balance: balance - amt }).eq('id', user.id)
      await refreshProfile()

      setMsg({ type: 'success', text: 'Investment created successfully!' })
      setAmount('')
      setPlanId('')
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <h1>Invest</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Available Balance</div>
            <div className="balance-display">${Number(balance).toFixed(2)}</div>
          </div>
        </div>
      </div>

      <form onSubmit={submit}>
        <div className="form-group">
          <label className="label">Select Plan</label>
          <select className="input" value={planId} onChange={e => setPlanId(e.target.value)} required>
            <option value="">Choose a mining plan</option>
            {plans.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.daily_rate}% daily • ${p.min_amount} min • {p.duration_days} days
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="label">Amount (USD)</label>
          <input
            className="input"
            type="number"
            step="0.01"
            min={plan?.min_amount || 0}
            max={balance}
            placeholder="Enter amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
          {plan && (
            <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
              Min: ${plan.min_amount} • Max: ${balance.toFixed(2)} • Duration: {plan.duration_days} days
            </p>
          )}
        </div>

        {plan && (
          <div className="card" style={{ margin: '16px 0', background: 'rgba(34, 197, 94, 0.05)', borderColor: 'rgba(34, 197, 94, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Info size={18} style={{ color: '#22c55e', marginTop: 2, flexShrink: 0 }} />
              <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Investment Summary</div>
                <div className="row" style={{ fontSize: 12 }}><span>Daily Return</span><span style={{ color: '#22c55e' }}>{plan.daily_rate}%</span></div>
                <div className="row" style={{ fontSize: 12 }}><span>Duration</span><span>{plan.duration_days} days</span></div>
                <div className="row" style={{ fontSize: 12 }}><span>Est. Total Return</span><span style={{ color: '#22c55e', fontWeight: 600 }}>{((plan.daily_rate / 100) * plan.duration_days).toFixed(1)}%</span></div>
                <div className="row" style={{ fontSize: 12 }}><span>Est. Daily Earning</span><span style={{ color: '#22c55e' }}>${((amt * plan.daily_rate) / 100).toFixed(2)}</span></div>
                <div className="row" style={{ fontSize: 12 }}><span>Est. Total Earning</span><span style={{ color: '#22c55e', fontWeight: 600 }}>${((amt * plan.daily_rate * plan.duration_days) / 100).toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        )}

        {msg.text && (
          <div className="card" style={{ marginBottom: 12, background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderColor: msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {msg.type === 'success' ? <CheckCircle size={18} style={{ color: '#22c55e' }} /> : <AlertCircle size={18} style={{ color: '#ef4444' }} />}
              <span style={{ color: msg.type === 'success' ? '#22c55e' : '#ef4444' }}>{msg.text}</span>
            </div>
          </div>
        )}

        <button className="btn" type="submit" disabled={!canSubmit} style={{ marginTop: 8 }}>
          {submitting ? 'Creating...' : 'Confirm Investment'}
        </button>
      </form>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Your Active Investments</h2>
        <InvestmentsList userId={user.id} />
      </div>
    </div>
  )
}

function InvestmentsList({ userId }) {
  const [investments, setInvestments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('investments')
      .select('*, plans(*)')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setInvestments(data || []); setLoading(false) })
  }, [userId])

  if (loading) return <div className="center" style={{ padding: 16 }}><div className="loading">Loading...</div></div>
  if (!investments.length) return <div className="card empty"><TrendingUp size={48} style={{ marginBottom: 12, color: '#334155' }} /><p>No active investments</p></div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {investments.map(inv => (
        <div key={inv.id} className="card plan-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div>
              <strong>{inv.plans?.name || 'Plan'}</strong>
              <span className="badge" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', marginLeft: 8 }}>Active</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600 }}>${Number(inv.amount).toFixed(2)}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{new Date(inv.start_date).toLocaleDateString()} - {new Date(inv.end_date).toLocaleDateString()}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, fontSize: 12 }}>
            <div style={{ textAlign: 'center', padding: '8px 0', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
              <div style={{ color: '#94a3b8' }}>Daily Rate</div>
              <div style={{ color: '#22c55e', fontWeight: 600 }}>{inv.plans?.daily_rate}%</div>
            </div>
            <div style={{ textAlign: 'center', padding: '8px 0', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
              <div style={{ color: '#94a3b8' }}>Days Left</div>
              <div style={{ fontWeight: 600 }}>{Math.max(0, Math.ceil((new Date(inv.end_date) - new Date()) / 86400000))}</div>
            </div>
            <div style={{ textAlign: 'center', padding: '8px 0', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
              <div style={{ color: '#94a3b8' }}>Daily Earning</div>
              <div style={{ color: '#22c55e', fontWeight: 600 }}>${((Number(inv.amount) * Number(inv.plans?.daily_rate)) / 100).toFixed(2)}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}