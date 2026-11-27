import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import { TrendingUp, Wallet, ArrowRight, Shield, Zap, Clock } from 'lucide-react'

export default function Home() {
  const { profile } = useAuth()
  const [ad, setAd] = useState(null)
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const [{ data: adData }, { data: plansData }] = await Promise.all([
        supabase.from('ads').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1),
        supabase.from('plans').select('*').eq('is_active', true).order('min_amount'),
      ])
      setAd(adData?.[0] || null)
      setPlans(plansData || [])
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return <div className="center"><div className="loading">Loading...</div></div>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1>Dashboard</h1>
      </div>

      <div className="card" style={{ marginBottom: 16, padding: 20 }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Available Balance</div>
            <div className="balance-display">${(profile?.balance ?? 0).toFixed(2)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#64748b' }}>USD</div>
          </div>
        </div>
      </div>

      {ad && (
        <a href={ad.link_url} target="_blank" rel="noreferrer" className="card" style={{ display: 'block', marginBottom: 16, background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} style={{ color: '#3b82f6' }} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>{ad.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 2 }}>{ad.description}</p>
            </div>
            <ArrowRight size={20} style={{ color: '#3b82f6' }} />
          </div>
          {ad.image_url && (
            <img src={ad.image_url} alt="" style={{ position: 'absolute', right: -50, bottom: -50, width: 150, height: 150, opacity: 0.1, borderRadius: '50%', objectFit: 'cover' }} />
          )}
        </a>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2>Mining Plans</h2>
        <Link to="/invest" style={{ fontSize: 13, fontWeight: 500 }}>View All</Link>
      </div>

      <div className="grid">
        {plans.slice(0, 4).map(p => (
          <Link to="/invest" key={p.id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="card plan-card" style={{ transition: 'transform 0.2s, box-shadow 0.2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <strong style={{ fontSize: 15 }}>{p.name}</strong>
                <span className="badge" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>Active</span>
              </div>
              <div style={{ marginBottom: 8 }}>
                <div className="row" style={{ fontSize: 13 }}>
                  <span style={{ color: '#94a3b8' }}>Min Investment</span>
                  <span><strong>${Number(p.min_amount).toFixed(2)}</strong></span>
                </div>
                <div className="row" style={{ fontSize: 13, marginTop: 4 }}>
                  <span style={{ color: '#94a3b8' }}>Daily Return</span>
                  <span style={{ color: '#22c55e', fontWeight: 600 }}>{p.daily_rate}%</span>
                </div>
                <div className="row" style={{ fontSize: 13, marginTop: 4 }}>
                  <span style={{ color: '#94a3b8' }}>Duration</span>
                  <span>{p.duration_days} days</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid #334155' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 12, color: '#94a3b8' }}>
                  <Clock size={14} />
                  {((p.daily_rate / 100) * p.duration_days).toFixed(1)}% total
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 12, color: '#94a3b8' }}>
                  <Shield size={14} />
                  Secured
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {plans.length === 0 && (
        <div className="card empty">
          <TrendingUp size={48} style={{ marginBottom: 12, color: '#334155' }} />
          <p>No mining plans available</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <Link to="/deposit" style={{ flex: 1, textDecoration: 'none' }}>
          <button className="btn btn-secondary">
            <Wallet size={18} style={{ marginRight: 6 }} /> Deposit
          </button>
        </Link>
        <Link to="/withdraw" style={{ flex: 1, textDecoration: 'none' }}>
          <button className="btn btn-primary">
            <TrendingUp size={18} style={{ marginRight: 6 }} /> Withdraw
          </button>
        </Link>
      </div>

      <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #334155' }}>
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>Features</h3>
        <div className="grid">
          <div className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
              <Zap size={20} style={{ color: '#22c55e' }} />
            </div>
            <strong style={{ fontSize: 13 }}>Daily Earnings</strong>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Automatic daily payouts</p>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
              <Shield size={20} style={{ color: '#3b82f6' }} />
            </div>
            <strong style={{ fontSize: 13 }}>Secure</strong>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Bank-grade security</p>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(139, 92, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
              <Clock size={20} style={{ color: '#8b5cf6' }} />
            </div>
            <strong style={{ fontSize: 13 }}>Flexible Plans</strong>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Multiple options</p>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(245, 158, 11, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
              <Wallet size={20} style={{ color: '#f59e0b' }} />
            </div>
            <strong style={{ fontSize: 13 }}>Fast Withdrawal</strong>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Quick processing</p>
          </div>
        </div>
      </div>
    </div>
  )
}