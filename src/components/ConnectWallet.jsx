import { useState, useEffect } from 'react'
import { Wallet, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react'

export default function ConnectWallet() {
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState(null)
  const supported = typeof window !== 'undefined' && Boolean(window.ethereum)

  useEffect(() => {
    if (window.ethereum) {
      setAccount(window.ethereum.selectedAddress || null)
      setChainId(window.ethereum.chainId ? Number(window.ethereum.chainId) : null)

      const handleAccounts = (accounts) => {
        setAccount(accounts[0] || null)
      }
      const handleChain = (chain) => {
        setChainId(chain ? Number(chain) : null)
      }

      window.ethereum.on('accountsChanged', handleAccounts)
      window.ethereum.on('chainChanged', handleChain)
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccounts)
        window.ethereum.removeListener('chainChanged', handleChain)
      }
    }
  }, [])

  const connect = async () => {
    if (!window.ethereum) {
      setError('MetaMask غير مثبت. يرجى تثبيت الإضافة من metamask.io')
      return
    }
    setConnecting(true)
    setError(null)
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAccount(accounts[0] || null)
      setChainId(Number(window.ethereum.chainId))
    } catch (err) {
      setError(err.message || 'فشل ربط المحفظة')
    } finally {
      setConnecting(false)
    }
  }

  if (!supported) {
    return (
      <div className="card" style={{ padding: 16, textAlign: 'center' }}>
        <AlertCircle size={24} style={{ color: '#ef4444', marginBottom: 8 }} />
        <p style={{ fontSize: 13, color: '#ef4444' }}>محفظة ويب3 غير مكتشفة في المتصفح</p>
      </div>
    )
  }

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <Wallet size={20} />
        <span style={{ fontWeight: 600, fontSize: 14 }}>محفظتك الإلكترونية</span>
      </div>

      {account ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8 }}>
            <CheckCircle2 size={16} style={{ color: '#22c55e' }} />
            <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#22c55e', flex: 1 }}>{account}</span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>الشبكة: {chainId ? String(chainId) : 'غير معروفة'}</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            عنوان محفظتك مرتبط ويمكن استخدامه كعنوان استلام للسحب.
          </div>
        </div>
      ) : (
        <button
          onClick={connect}
          disabled={connecting}
          className="btn"
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          {connecting ? (
            <>
              <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
              <span>جاري الربط...</span>
            </>
          ) : (
            <>
              <Wallet size={18} />
              <span>ربط محفظة ميتاماسك</span>
            </>
          )}
        </button>
      )}

      {error && (
        <div style={{ marginTop: 10, padding: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, fontSize: 12, color: '#ef4444' }}>
          <AlertCircle size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {error}
        </div>
      )}
    </div>
  )
}
