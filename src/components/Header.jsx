import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { Menu, Bell, Home, TrendingUp, Wallet, User } from 'lucide-react'

const navItems = [
  { key: 'home', label: 'home', icon: Home },
  { key: 'invest', label: 'invest', icon: TrendingUp },
  { key: 'earnings', label: 'earnings', icon: Wallet },
  { key: 'profile', label: 'profile', icon: User },
]

export default function Header() {
  const { t, lang } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const notifications = [
    { id: 1, title: t('dailyEarnings'), text: 'تم إضافة أرباحك اليومية', time: 'منذ دقيقتين', read: false },
    { id: 2, title: 'Deposit', text: 'تم استلام إيداعك بنجاح', time: 'منذ ساعة', read: true },
    { id: 3, title: t('withdraw'), text: 'طلب السحب قيد المعالجة', time: 'منذ 3 ساعات', read: false },
  ]

  return (
    <header className="header">
      <div className="header-content">
        {/* أقصى اليسار: قائمة + إشعارات */}
        <div className="header-left flex items-center gap-2">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="header-btn p-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition"
            aria-label="القائمة"
          >
            {menuOpen ? <XIcon size={20} /> : <Menu size={20} />}
          </button>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative header-btn p-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition"
            aria-label="الإشعارات"
          >
            <Bell size={20} />
            {!notifications.some((n) => !n.read) && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            )}
          </button>
        </div>

        {/* أقصى اليمين: شعار + اسم التطبيق */}
        <div className="header-right flex items-center gap-2 ml-auto">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <span className="text-xs font-bold">M</span>
          </div>
          <span className="brand-text font-bold text-lg tracking-tight">
            Cloud Mining
          </span>
        </div>
      </div>

      {/* قائمة الاختصارات (تتسع من أقصى اليسار) */}
      {menuOpen && (
        <div className="mobile-menu absolute top-full left-0 w-full bg-white border border-gray-200 rounded-b-lg shadow-lg z-50 py-3">
          <nav className="px-4">
            {navItems.map((item) => (
              <button
                key={item.key}
                className="mobile-nav-item flex items-center gap-3 w-full px-4 py-3 text-left rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <item.icon size={18} />
                <span className="text-sm font-medium">{t(item.key)}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* لوحة الإشعارات (تتسع من أقصى اليسار تحت أيقونة الجرس) */}
      {notificationsOpen && (
        <div className="notifications-panel absolute top-full left-0 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-50 mt-2 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900">{t('dailyEarnings')}</h3>
            <p className="text-xs text-gray-500 mt-0.5">الإشعارات الحديثة</p>
          </div>
          <div className="py-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`px-4 py-3 flex items-start gap-3 border-b border-gray-50 last:border-0 ${
                  !n.read ? 'bg-blue-50' : ''
                }`}
              >
                <div className="w-2 h-2 rounded-full mt-1.5 bg-blue-600"></div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold text-gray-900 ${!n.read ? 'text-blue-700' : ''}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.text}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-gray-100">
            <button className="w-full py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded transition">
              عرض جميع الإشعارات
            </button>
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
