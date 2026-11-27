import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { FileText, Shield, AlertTriangle, Lock, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const policyIcons = {
  privacy: Lock,
  terms: FileText,
  withdrawal: Shield,
  risk: AlertTriangle,
}

const policyColors = {
  privacy: '#3b82f6',
  terms: '#8b5cf6',
  withdrawal: '#f59e0b',
  risk: '#ef4444',
}

export default function Policy() {
  const { slug } = useParams()
  const [policy, setPolicy] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('policies').select('*').eq('slug', slug).single().then(({ data }) => {
      setPolicy(data)
      setLoading(false)
    })
  }, [slug])

  const Icon = policyIcons[slug] || FileText
  const color = policyColors[slug] || '#3b82f6'

  if (loading) return <div className="center"><div className="loading">Loading...</div></div>

  return (
    <div className="container">
      <Link to="/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 13, marginBottom: 16, textDecoration: 'none' }}>
        <ArrowLeft size={18} />
        Back
      </Link>

      {policy ? (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={24} style={{ color }} />
            </div>
            <div>
              <h1 style={{ fontSize: 22 }}>{policy.title}</h1>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Last updated: {new Date(policy.updated_at || policy.created_at).toLocaleDateString()}</div>
            </div>
          </div>

          <div className="card policy-content" style={{ lineHeight: 1.8 }}>
            {policy.content.split('\n').map((paragraph, i) => (
              <p key={i} style={{ marginBottom: 12, whiteSpace: 'pre-wrap' }}>{paragraph}</p>
            ))}
          </div>
        </>
      ) : (
        <div className="card empty">
          <FileText size={48} style={{ marginBottom: 12, color: '#334155' }} />
          <p>Policy not found</p>
        </div>
      )}
    </div>
  )
}