'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { useLanguage } from '@/context/language-context'
import { Menu, X, LayoutDashboard, Users, Film, Upload, LogOut } from 'lucide-react'

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const { logout } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()

  const menuItems = [
    { icon: LayoutDashboard, labelKey: 'sidebar.dashboard', href: '/dashboard' },
    { icon: Users, labelKey: 'sidebar.users', href: '/users' },
    { icon: Film, labelKey: 'sidebar.movies', href: '/movies' },
    { icon: Upload, labelKey: 'sidebar.upload', href: '/upload' },
  ]

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-primary text-primary-foreground shadow-md"
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 flex flex-col h-full">
          {/* Logo */}
          <div className="mb-8 mt-10 md:mt-0">
            <h2 className="text-2xl font-bold text-sidebar-foreground">MovieHub</h2>
            <p className="text-xs text-sidebar-foreground/60">Admin</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground transition-smooth group ${
                    isActive
                      ? 'bg-sidebar-accent font-semibold'
                      : 'hover:bg-sidebar-accent'
                  }`}
                >
                  <Icon
                    size={20}
                    className={isActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/70 group-hover:text-sidebar-foreground'}
                  />
                  <span className="text-sm font-medium">{t(item.labelKey)}</span>
                </Link>
              )
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-destructive/10 transition-smooth group"
          >
            <LogOut size={20} className="text-sidebar-foreground/70 group-hover:text-destructive" />
            <span className="text-sm font-medium">{t('sidebar.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  )
}
