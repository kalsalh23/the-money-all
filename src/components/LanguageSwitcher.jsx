import { useLanguage } from '../contexts/LanguageContext'
import { Globe, Menu, X, ChevronDown } from 'lucide-react'

export default function LanguageSwitcher() {
  const { lang, setLang, t, languages } = useLanguage()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="language-toggle flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
        aria-label={t('language')}
      >
        <Globe size={16} />
        <span>{lang === 'ar' ? t('arabic') : t('english')}</span>
        <ChevronDown size={14} />
      </button>

      {open && (
        <div className="language-menu absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition ${
                lang === l.code
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {lang === l.code && <span>✓</span>}
              <span>{l.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}