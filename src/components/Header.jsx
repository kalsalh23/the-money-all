import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'
import { Menu, Bell, Home, TrendingUp, Wallet, User } from 'lucide-react'
import LanguageSwitcher from './LanguageSwitcher'

const navItems = [
  { key: 'home', path: '/', icon: Home },
  { key: 'invest', path: '/invest', icon: TrendingUp },
  { key: 'earnings', path: '/earnings', icon: Wallet },
  { key: 'profile', path: '/profile', icon: User },
]

export default function Header() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const notifications = [
    { id: 1, title: t('notifDailyTitle'), text: t('notifDailyText'), time: t('minutesAgo'), read: false },
    { id: 2, title: t('notifDepositTitle'), text: t('notifDepositText'), time: t('hourAgo'), read: true },
    { id: 3, title: t('notifWithdrawTitle'), text: t('notifWithdrawText'), time: t('hours3Ago'), read: false },
  ]

  const hasUnread = notifications.some((n) => !n.read)

  const go = (path) => {
    navigate(path)
    setMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="header-content">
        {/* أقصى اليسار: قائمة + إشعارات */}
        <div className="header-left">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="header-btn"
            aria-label={t('home')}
          >
            {menuOpen ? <XIcon size={20} /> : <Menu size={20} />}
          </button>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="header-btn relative"
            aria-label={t('notifications')}
          >
            <Bell size={20} />
            {hasUnread && (
              <span className="notif-badge"></span>
            )}
          </button>
        </div>

        {/* أقصى اليمين: شعار + اسم الموقع + اسم التطبيق + محوّل اللغة */}
        <div className="header-right">
          <div className="logo-badge">M</div>
          <span className="site-name">Monus</span>
          <span className="brand-text">Cloud Mining</span>
          <LanguageSwitcher />
        </div>
      </div>

      {/* قائمة الاختصارات (تتسع من أقصى اليسار) */}
      {menuOpen && (
        <div className="mobile-menu">
          <nav>
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => go(item.path)}
                className="mobile-nav-item"
              >
                <item.icon size={18} />
                <span>{t(item.key)}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* لوحة الإشعارات (تتسع من أقصى اليسار تحت أيقونة الجرس) */}
      {notificationsOpen && (
        <div className="notifications-panel">
          <div className="notif-head">
            <h3>{t('notifications')}</h3>
            <p>{t('recentNotifications')}</p>
          </div>
          <div className="notif-list">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`notif-item ${!n.read ? 'unread' : ''}`}
              >
                <div className="notif-dot"></div>
                <div className="notif-body">
                  <p className={`notif-title ${!n.read ? 'unread' : ''}`}>{n.title}</p>
                  <p className="notif-text">{n.text}</p>
                  <p className="notif-time">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="notif-footer">
            <button className="notif-footer-btn">{t('viewAllNotifications')}</button>
          </div>
        </div>
      )}
    </header>
  )
}

function XIcon({ size }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}