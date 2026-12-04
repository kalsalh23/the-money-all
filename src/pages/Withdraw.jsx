import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { CreditCard, AlertCircle, Check, Info, Loader2 } from 'lucide-react'

const networks = [
  { value: 'USDT-TRC20', label: 'USDT (TRC20 - Tron)', note: 'Low fees, fast' },
  { value: 'USDT-BEP20', label: 'USDT (BEP20 - BSC)', note: 'Low fees' },
  { value: 'USDT-ERC20', label: 'USDT (ERC20 - Ethereum)', note: 'Higher fees' },
  { value: 'BTC', label: 'Bitcoin (BTC)', note: 'Bitcoin network' },
  { value: 'BNB', label: 'BNB (BEP20)', note: 'BNB Chain' },
]

export default function Withdraw() {
  const { user, refreshProfile } = useAuth()
  const [amount, setAmount] = useState('')
  const [address, setAddress] = useState('')
  const [network, setNetwork] = useState('USDT-TRC20')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)
  const [balance, setBalance] = useState(0)
  const [withdrawals, setWithdrawals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const [{ data: prof }, { data: wd }] = await Promise.all([
        supabase.from('profiles').select('balance').eq('id', user.id).single(),
        supabase.from('withdrawals').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      ])
      setBalance(prof?.balance || 0)
      setWithdrawals(wd || [])
      setLoading(false)
    }
    loadData()
  }, [user])

  const amt = Number(amount) || 0
  const fee = amt * 0.05
  const net = amt - fee
  const availableBalance = balance
  const canSubmit = amt >= 10 && amt <= availableBalance && address.trim().length > 0 && !submitting

  const submit = async (e) => {
    e.preventDefault()
    if (amt < 10) { setMsg({ type: 'error', text: 'الحد الأدنى للسحب 10 دولارات' }); return }
    if (amt > availableBalance) { setMsg({ type: 'error', text: 'الرصيد المتاح غير كافٍ' }); return }
    if (!address.trim()) { setMsg({ type: 'error', text: 'أدخل عنوان الوجهة' }); return }

    setSubmitting(true)
    setMsg({ type: '', text: '' })

    try {
      const { data: prof } = await supabase.from('profiles').select('balance, reserved_balance').eq('id', user.id).single()
      if (prof.balance < amt) { setMsg({ type: 'error', text: 'الرصيد المتاح غير كافٍ' }); return }

      await supabase.from('withdrawals').insert({
        user_id: user.id,
        amount: amt,
        fee,
        net_amount: net,
        address: address.trim(),
        network,
        status: 'pending'
      })

      await supabase.from('profiles').update({ balance: prof.balance - amt }).eq('id', user.id)
      await refreshProfile()

      setMsg({ type: 'success', text: 'Withdrawal request submitted' })
      setAmount('')
      setAddress('')
      loadData()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const loadData = async () => {
    const [{ data: prof }, { data: wd }] = await Promise.all([
      supabase.from('profiles').select('balance').eq('id', user.id).single(),
      supabase.from('withdrawals').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    ])
    setBalance(prof?.balance || 0)
    setWithdrawals(wd || [])
  }

  if (loading) return <div className="center"><div className="loading">Loading...</div></div>

  const selNetwork = networks.find(n => n.value === network)

  return (
    <div className="container">
      <h1>Withdraw</h1>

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
          <label className="label">Amount (USD)</label>
          <input
            className="input"
            type="number"
            step="0.01"
            min="10"
            max={balance}
            placeholder="Enter amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
          <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>الحد الأدنى: 10$ • الحد الأقصى: ${Math.round(availableBalance).toFixed(2)}$</p>
        </div>

        <div className="form-group">
          <label className="label">Destination Address</label>
          <input
            className="input"
            placeholder="Enter wallet address"
            value={address}
            onChange={e => setAddress(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Network</label>
          <select className="input" value={network} onChange={e => setNetwork(e.target.value)} required>
            {networks.map(n => (
              <option key={n.value} value={n.value}>{n.label}</option>
            ))}
          </select>
          {selNetwork && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{selNetwork.note}</p>}
        </div>

        {amt > 0 && (
          <div className="withdrawal-summary">
            <div className="row"><span style={{ color: '#94a3b8' }}>Amount</span><span>${amt.toFixed(2)}</span></div>
            <div className="row"><span style={{ color: '#94a3b8' }}>Fee (5%)</span><span style={{ color: '#f59e0b' }}>${fee.toFixed(2)}</span></div>
            <div className="row">
              <span style={{ fontWeight: 600 }}>You Receive</span>
              <strong style={{ color: '#22c55e', fontSize: 16 }}>${net.toFixed(2)}</strong>
            </div>
          </div>
        )}

        <div className="card" style={{ margin: '16px 0', background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <Info size={18} style={{ color: '#3b82f6', marginTop: 2, flexShrink: 0 }} />
            <div style={{ fontSize: 13, lineHeight: 1.6 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Withdrawal Policy</div>
              <ul style={{ marginLeft: 16, fontSize: 12, color: '#94a3b8' }}>
                <li style={{ marginBottom: 4 }}>رسم سحب 5% يُطبق على كل طلب</li>
                <li style={{ marginBottom: 4 }}>الحد الأدنى للسحب: 10 دولارات</li>
                <li style={{ marginBottom: 4 }}>20% من كل إيداع تُحفظ نهائياً ولا تُسحب</li>
                <li>يتم السحب فقط من الرصيد المتاح (80% من الإيداعات)</li>
              </ul>
            </div>
          </div>
        </div>

        {msg.text && (
          <div className="card" style={{ marginBottom: 12, background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderColor: msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {msg.type === 'success' ? <Check size={18} style={{ color: '#22c55e' }} /> : <AlertCircle size={18} style={{ color: '#ef4444' }} />}
              <span style={{ color: msg.type === 'success' ? '#22c55e' : '#ef4444' }}>{msg.text}</span>
            </div>
          </div>
        )}

        <button className="btn" type="submit" disabled={!canSubmit} style={{ marginTop: 8 }}>
          {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Submit Withdrawal Request'}
        </button>
      </form>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Withdrawal History</h2>
        <WithdrawalsList withdrawals={withdrawals} onRefresh={loadData} />
      </div>
    </div>
  )
}

function WithdrawalsList({ withdrawals, _onRefresh }) {
  const statusConfig = {
    pending: { label: 'Pending', color: '#f59e0b' },
    approved: { label: 'Approved', color: '#22c55e' },
    rejected: { label: 'Rejected', color: '#ef4444' },
    completed: { label: 'Completed', color: '#3b82f6' },
  }

  if (!withdrawals.length) return <div className="card empty"><CreditCard size={48} style={{ marginBottom: 12, color: '#334155' }} /><p>No withdrawal requests</p></div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {withdrawals.map(w => {
        const cfg = statusConfig[w.status] || { label: w.status, color: '#94a3b8' }
        return (
          <div key={w.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong>${Number(w.amount).toFixed(2)}</strong>
                <span className="badge" style={{ background: `${cfg.color}20`, color: cfg.color, marginLeft: 8 }}>{cfg.label}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>Fee: ${Number(w.fee).toFixed(2)}</div>
                <div style={{ fontSize: 12, color: '#22c55e', fontWeight: 600 }}>Receive: ${Number(w.net_amount).toFixed(2)}</div>
              </div>
            </div>
            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
              <div style={{ color: '#94a3b8', wordBreak: 'break-all' }}>
                {w.network} • {w.address.slice(0, 20)}...
              </div>
              <div style={{ color: '#64748b' }}>{new Date(w.created_at).toLocaleString()}</div>
            </div>
            {w.processed_at && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#22c55e' }}>
                Processed: {new Date(w.processed_at).toLocaleString()}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}