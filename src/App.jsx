import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AdminProvider, useAdmin } from './contexts/AdminContext'
import { LanguageProvider } from './contexts/LanguageContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Invest from './pages/Invest'
import Earnings from './pages/Earnings'
import Profile from './pages/Profile'
import Deposit from './pages/Deposit'
import Withdraw from './pages/Withdraw'
import Admin from './pages/Admin'
import Policy from './pages/Policy'
import BottomNav from './components/BottomNav'
import Header from './components/Header'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="center">Loading...</div>
  if (!user) return <Navigate to="/login" />
  return children
}

function AdminProtected({ children }) {
  const { user, loading: authLoading } = useAuth()
  const { isAdmin, loading: adminLoading } = useAdmin()
  if (authLoading || adminLoading) return <div className="center">Loading...</div>
  if (!user) return <Navigate to="/login" />
  if (!isAdmin) return <Navigate to="/" />
  return children
}

function Layout({ children }) {
  return (
    <>
      <Header />
      {children}
      <BottomNav />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <LanguageProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Layout><Login /></Layout>} />
              <Route path="/register" element={<Layout><Register /></Layout>} />
              <Route path="/" element={<Protected><Layout><Home /></Layout></Protected>} />
              <Route path="/invest" element={<Protected><Layout><Invest /></Layout></Protected>} />
              <Route path="/earnings" element={<Protected><Layout><Earnings /></Layout></Protected>} />
              <Route path="/profile" element={<Protected><Layout><Profile /></Layout></Protected>} />
              <Route path="/deposit" element={<Protected><Layout><Deposit /></Layout></Protected>} />
              <Route path="/withdraw" element={<Protected><Layout><Withdraw /></Layout></Protected>} />
              <Route path="/admin" element={<AdminProtected><Layout><Admin /></Layout></AdminProtected>} />
              <Route path="/policy/:slug" element={<Protected><Layout><Policy /></Layout></Protected>} />
            </Routes>
          </BrowserRouter>
        </LanguageProvider>
      </AdminProvider>
    </AuthProvider>
  )
}