'use client'

import { useTheme } from '@/context/theme-context'
import { useLanguage } from '@/context/language-context'
import { Moon, Sun } from 'lucide-react'

export default function Header() {
  const { isDark, toggleTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()

  return (
    <header className="bg-card border-b border-border px-4 md:px-6 py-3 md:py-4 flex items-center justify-end gap-3">
      {/* Language Switcher */}
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as 'en' | 'uz')}
        className="px-2 md:px-3 py-1.5 md:py-2 rounded-lg border border-border bg-input text-foreground text-sm hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
        aria-label="Tilni tanlang"
      >
        <option value="en">English</option>
        <option value="uz">O&apos;zbekcha</option>
      </select>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="p-1.5 md:p-2 rounded-lg border border-border hover:bg-secondary transition-smooth"
        aria-label={t('header.toggleTheme')}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  )
}
