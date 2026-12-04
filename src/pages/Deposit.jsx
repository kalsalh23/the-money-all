import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { QRCodeCanvas as QRCode } from 'qrcode.react'
import { Copy, Check, AlertCircle, Info, CreditCard, Loader2 } from 'lucide-react'

export default function Deposit() {
  const { user, refreshProfile } = useAuth()
  const [networks, setNetworks] = useState([])
  const [net, setNet] = useState('')
  const [amount, setAmount] = useState('')
  const [tx, setTx] = useState('')
  const [copied, setCopied] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const [destAddress, setDestAddress] = useState('')

  useEffect(() => {
    const loadAddresses = async () => {
      const { data } = await supabase
        .from('deposit_addresses')
        .select('*')
        .eq('is_active', true)
        .order('network')
      if (data && data.length > 0) {
        setNetworks(data)
        setNet(data[0].network)
        setDestAddress(data[0].address)
      } else {
        // Fallback to defaults
        const defaults = [
          { network: 'USDT-TRC20', address: 'TRX_ADDRESS_PLACEHOLDER', note: 'Tron network (TRC20)' },
          { network: 'USDT-BEP20', address: 'BSC_ADDRESS_PLACEHOLDER', note: 'BSC network (BEP20)' },
          { network: 'USDT-ERC20', address: 'ETH_ADDRESS_PLACEHOLDER', note: 'Ethereum network (ERC20)' },
          { network: 'BTC', address: 'BTC_ADDRESS_PLACEHOLDER', note: 'Bitcoin network' },
          { network: 'BNB', address: 'BNB_ADDRESS_PLACEHOLDER', note: 'BNB Chain (BEP20)' },
        ]
        setNetworks(defaults)
        setNet(defaults[0].network)
      }
      setLoading(false)
    }
    loadAddresses()
  }, [])

  const sel = networks.find(n => n.network === net)
  const selAddr = sel?.address || destAddress

  const copyAddress = () => {
    if (sel?.address) {
      navigator.clipboard.writeText(sel.address)
      setCopied(sel.network)
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!sel) return
    const amt = Number(amount)
    if (!amt || amt <= 0) { setMsg({ type: 'error', text: 'Enter a valid amount' }); return }
    if (!tx.trim()) { setMsg({ type: 'error', text: 'Enter transaction hash' }); return }

    setSubmitting(true)
    setMsg({ type: '', text: '' })

    try {
      const retained = amt * 0.2
      const transferred = amt - retained
      await supabase.from('deposits').insert({
        user_id: user.id,
        amount: amt,
        network: net,
        tx_hash: tx.trim(),
        status: 'confirmed',
        retained: retained,
        transferred: transferred,
        dest_address: selAddr
      })

      // Credit user: 80% available balance, 20% reserved (untouchable)
      const { data: prof } = await supabase.from('profiles').select('balance, reserved_balance').eq('id', user.id).single()
      await supabase.from('profiles').update({
        balance: Number(prof.balance || 0) + transferred,
        reserved_balance: Number(prof.reserved_balance || 0) + retained
      }).eq('id', user.id)
      await refreshProfile()

      setMsg({ type: 'success', text: `تم الإيداع. تُرسل 80% للرصيد المتاح و 20% للمحجوز نهائياً.` })
      setAmount('')
      setTx('')
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="center"><div className="loading">Loading...</div></div>

  return (
    <div className="container">
      <h1>Deposit</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <label className="label">Select Network</label>
        <select className="input" value={net} onChange={e => setNet(e.target.value)}>
          {networks.map(n => (
            <option key={n.network} value={n.network}>{n.network}</option>
          ))}
        </select>
        {sel && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{sel.note}</p>}
      </div>

      {sel && (
        <div className="card" style={{ marginBottom: 16, textAlign: 'center' }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: 8, fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>
              <CreditCard size={14} />
              <span>{sel.network}</span>
            </div>
            <div className="qr-code">
              <QRCode value={sel.address} size={180} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
            <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: 12 }} onClick={copyAddress}>
              {copied === sel.network ? <Check size={14} style={{ color: '#22c55e' }} /> : <Copy size={14} />}
              {copied === sel.network ? 'Copied' : 'Copy Address'}
            </button>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#94a3b8', wordBreak: 'break-all', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
            {sel.address}
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16, background: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <Info size={18} style={{ color: '#3b82f6', marginTop: 2, flexShrink: 0 }} />
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Important Notes</div>
            <ul style={{ marginLeft: 16, fontSize: 12, color: '#94a3b8' }}>
              <li style={{ marginBottom: 4 }}>Send only the selected network's token to this address</li>
              <li style={{ marginBottom: 4 }}>Minimum deposit: $10 (varies by network)</li>
              <li style={{ marginBottom: 4 }}>Deposits require 1-12 confirmations depending on network</li>
              <li>After sending, submit the transaction hash below for verification</li>
            </ul>
          </div>
        </div>
      </div>

      <form onSubmit={submit}>
        <div className="form-group">
          <label className="label">Deposit Amount (USD)</label>
          <input
            className="input"
            type="number"
            step="0.01"
            min="10"
            placeholder="Enter amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label">Transaction Hash</label>
          <input
            className="input"
            placeholder="Paste TX hash here"
            value={tx}
            onChange={e => setTx(e.target.value)}
            required
          />
        </div>

        {msg.text && (
          <div className="card" style={{ marginBottom: 12, background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderColor: msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {msg.type === 'success' ? <Check size={18} style={{ color: '#22c55e' }} /> : <AlertCircle size={18} style={{ color: '#ef4444' }} />}
              <span style={{ color: msg.type === 'success' ? '#22c55e' : '#ef4444' }}>{msg.text}</span>
            </div>
          </div>
        )}

        <button className="btn" type="submit" disabled={submitting} style={{ marginTop: 8 }}>
          {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Submit for Review'}
        </button>
      </form>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Your Deposit History</h2>
        <DepositsList userId={user.id} />
      </div>
    </div>
  )
}

function DepositsList({ userId }) {
  const [deposits, setDeposits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('deposits')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setDeposits(data || []); setLoading(false) })
  }, [userId])

  const statusConfig = {
    pending: { label: 'Pending', color: '#f59e0b', icon: '⏳' },
    confirmed: { label: 'Confirmed', color: '#22c55e', icon: '✅' },
    rejected: { label: 'Rejected', color: '#ef4444', icon: '❌' },
  }

  if (loading) return <div className="center" style={{ padding: 16 }}><div className="loading">Loading...</div></div>
  if (!deposits.length) return <div className="card empty"><CreditCard size={48} style={{ marginBottom: 12, color: '#334155' }} /><p>No deposits yet</p></div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {deposits.map(d => {
        const cfg = statusConfig[d.status] || { label: d.status, color: '#94a3b8' }
        return (
          <div key={d.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong>${Number(d.amount).toFixed(2)}</strong>
                <span className="badge" style={{ background: `${cfg.color}20`, color: cfg.color, marginLeft: 8 }}>{cfg.label}</span>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12, color: '#94a3b8' }}>
                {d.network}
                <br />{new Date(d.created_at).toLocaleDateString()}
              </div>
            </div>
            {d.tx_hash && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#64748b', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                TX: {d.tx_hash}
              </div>
            )}
            {d.confirmed_at && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#22c55e' }}>
                Confirmed: {new Date(d.confirmed_at).toLocaleString()}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
