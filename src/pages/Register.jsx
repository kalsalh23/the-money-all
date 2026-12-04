import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Mail, Lock, AlertCircle, CheckCircle, Loader2, User, Shield } from 'lucide-react'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email || !password || !confirmPassword) { setMsg({ type: 'error', text: 'Fill all fields' }); return }
    if (password !== confirmPassword) { setMsg({ type: 'error', text: 'Passwords do not match' }); return }
    if (password.length < 6) { setMsg({ type: 'error', text: 'Password must be at least 6 characters' }); return }

    setSubmitting(true)
    setMsg({ type: '', text: '' })

    try {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          email,
          balance: 0,
          role: 'user',
          created_at: new Date().toISOString()
        })
      }
      setMsg({ type: 'success', text: 'Account created! Check your email to confirm.' })
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <div className="card auth-card" style={{ maxWidth: 400 }}>
        <div className="auth-title">
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #22c55e, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <User size={24} style={{ color: '#fff' }} />
          </div>
          <h1>Create Account</h1>
          <p>Start your mining journey today</p>
        </div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="label">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                className="input"
                style={{ paddingLeft: 44 }}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                className="input"
                style={{ paddingLeft: 44 }}
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                className="input"
                style={{ paddingLeft: 44 }}
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {msg.text && (
            <div className="card" style={{ marginBottom: 12, background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderColor: msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {msg.type === 'success' ? <CheckCircle size={18} style={{ color: '#22c55e' }} /> : <AlertCircle size={18} style={{ color: '#ef4444' }} />}
                <span style={{ color: msg.type === 'success' ? '#22c55e' : '#ef4444' }}>{msg.text}</span>
              </div>
            </div>
          )}

          <button className="btn" type="submit" disabled={submitting} style={{ marginTop: 8 }}>
            {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Create Account'}
          </button>
        </form>

        <div className="card" style={{ marginTop: 16, background: 'rgba(34, 197, 94, 0.05)', borderColor: 'rgba(34, 197, 94, 0.2)', fontSize: 12 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <Shield size={16} style={{ color: '#22c55e', marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Secure Registration</div>
              <div style={{ color: '#94a3b8' }}>Your account is ready • Your data is encrypted • No spam ever</div>
            </div>
          </div>
        </div>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}