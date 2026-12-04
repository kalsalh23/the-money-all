import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { User, Mail, Calendar, Shield, LogOut, Settings, CreditCard, FileText, AlertTriangle, Lock } from 'lucide-react'
import ConnectWallet from '../components/ConnectWallet'

export default function Profile() {
  const { profile, user, signOut } = useAuth()
  const nav = useNavigate()

  const handleSignOut = async () => { await signOut(); nav('/login') }

  return (
    <div className="container">
      <h1>Account</h1>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #22c55e, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={24} style={{ color: '#fff' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 600 }}>{user?.email || 'User'}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Member since {profile?.created_at?.slice(0, 10)}</div>
          </div>
          {profile?.role === 'admin' && (
            <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}>
              Admin
            </span>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CreditCard size={18} style={{ color: '#22c55e' }} />
          </div>
          <span>الرصيد المتاح للسحب</span>
        </div>
        <strong style={{ fontSize: 20, color: '#22c55e' }}>${(profile?.balance ?? 0).toFixed(2)}</strong>
        <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>هذا المبلغ متاح للسحب (80% من كل إيداع)</p>
      </div>

      <div className="card" style={{ marginBottom: 16, borderColor: 'rgba(249, 115, 22, 0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(249, 115, 22, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={18} style={{ color: '#f59e0b' }} />
          </div>
          <span>الرصيد المحجوز (لا يُسحب)</span>
        </div>
        <strong style={{ fontSize: 20, color: '#f59e0b' }}>${(profile?.reserved_balance ?? 0).toFixed(2)}</strong>
        <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>20% من كل إيداع تُحفظ نهائياً ولا تمس ولا تُسحب أبداً</p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, marginBottom: 10, color: '#94a3b8' }}>ربط المحفظة</h3>
        <ConnectWallet />
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ padding: '12px 0', borderBottom: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={18} style={{ color: '#3b82f6' }} />
            </div>
            <span>البريد الإلكتروني</span>
          </div>
          <span style={{ color: '#94a3b8', fontSize: 13 }}>{user?.email}</span>
        </div>
        <div className="row" style={{ padding: '12px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(139, 92, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={18} style={{ color: '#8b5cf6' }} />
            </div>
            <span>تاريخ الانضمام</span>
          </div>
          <span style={{ color: '#94a3b8', fontSize: 13 }}>{profile?.created_at?.slice(0, 10)}</span>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, marginBottom: 12, color: '#94a3b8' }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Link to="/deposit" style={{ textDecoration: 'none' }}>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px' }}>
              <CreditCard size={22} />
              <span style={{ fontSize: 12 }}>Deposit</span>
            </button>
          </Link>
          <Link to="/withdraw" style={{ textDecoration: 'none' }}>
            <button className="btn btn-primary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px' }}>
              <CreditCard size={22} />
              <span style={{ fontSize: 12 }}>Withdraw</span>
            </button>
          </Link>
          <Link to="/invest" style={{ textDecoration: 'none' }}>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px' }}>
              <Shield size={22} />
              <span style={{ fontSize: 12 }}>Invest</span>
            </button>
          </Link>
          <Link to="/earnings" style={{ textDecoration: 'none' }}>
            <button className="btn btn-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '16px 12px' }}>
              <CreditCard size={22} />
              <span style={{ fontSize: 12 }}>Earnings</span>
            </button>
          </Link>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, marginBottom: 12, color: '#94a3b8' }}>Policies & Legal</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/policy/privacy" style={{ textDecoration: 'none' }}>
            <button className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 10 }}>
              <Lock size={18} />
              <span>Privacy Policy</span>
            </button>
          </Link>
          <Link to="/policy/terms" style={{ textDecoration: 'none' }}>
            <button className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 10 }}>
              <FileText size={18} />
              <span>Terms of Service</span>
            </button>
          </Link>
          <Link to="/policy/withdrawal" style={{ textDecoration: 'none' }}>
            <button className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 10 }}>
              <CreditCard size={18} />
              <span>Withdrawal & Fee Policy</span>
            </button>
          </Link>
          <Link to="/policy/risk" style={{ textDecoration: 'none' }}>
            <button className="btn btn-outline" style={{ justifyContent: 'flex-start', gap: 10 }}>
              <AlertTriangle size={18} />
              <span>Risk Disclaimer</span>
            </button>
          </Link>
        </div>
      </div>

      {profile?.role === 'admin' && (
        <div style={{ marginBottom: 16 }}>
          <Link to="/admin" style={{ textDecoration: 'none' }}>
            <button className="btn btn-purple" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Settings size={18} />
              <span>Admin Dashboard</span>
            </button>
          </Link>
        </div>
      )}

      <button className="btn btn-danger" onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <LogOut size={18} />
        <span>Sign Out</span>
      </button>
    </div>
  )
}