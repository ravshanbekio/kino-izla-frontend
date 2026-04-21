'use client'

import { useLanguage } from '@/context/language-context'
import { Film, Users, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { t } = useLanguage()

  const summaryCards = [
    {
      titleKey: 'dashboard.totalUsers',
      value: '2,543',
      icon: Users,
      color: 'bg-blue-50 dark:bg-blue-950',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      titleKey: 'dashboard.totalMovies',
      value: '1,284',
      icon: Film,
      color: 'bg-purple-50 dark:bg-purple-950',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      titleKey: 'dashboard.uploadedToday',
      value: '12',
      icon: TrendingUp,
      color: 'bg-green-50 dark:bg-green-950',
      iconColor: 'text-green-600 dark:text-green-400',
    },
  ]

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('dashboard.title')}</h1>
      </div>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.titleKey}
              className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-smooth"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm mb-1">{t(card.titleKey)}</p>
                  <p className="text-3xl font-bold text-foreground">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon className={`${card.iconColor}`} size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
