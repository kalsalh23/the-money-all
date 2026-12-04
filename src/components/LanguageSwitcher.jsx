import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { Globe, ChevronDown } from 'lucide-react'

export default function LanguageSwitcher() {
  const { lang, setLang, t, languages } = useLanguage()
  const [open, setOpen] = useState(false)

  return (
    <div className="language-switcher relative">
      <button
        onClick={() => setOpen(!open)}
        className="language-toggle"
        aria-label={t('language')}
      >
        <Globe size={16} />
        <span>{lang === 'ar' ? t('arabic') : t('english')}</span>
        <ChevronDown size={14} />
      </button>

      {open && (
        <div className="language-menu absolute right-0 mt-2 w-40">
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              className={`language-item ${lang === l.code ? 'active' : ''}`}
            >
              {lang === l.code && <span className="check">✓</span>}
              <span>{l.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
