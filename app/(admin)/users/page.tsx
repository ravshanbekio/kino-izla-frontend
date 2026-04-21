'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { Search, Trash2, Eye, AlertCircle, RotateCcw } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import { getUsers } from '@/lib/api'

interface User {
  id: string
  first_name: string | null
  last_name: string | null
  username: string
  chat_id: number
  balance: number
}

export default function UsersPage() {
  const { t } = useLanguage()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [deletedUsers, setDeletedUsers] = useState<string[]>([])
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  const itemsPerPage = 10

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getUsers()
      const validatedUsers = Array.isArray(data) ? data.filter(user => user?.id && user?.username) : []
      setUsers(validatedUsers)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('users.errorLoading'))
      setUsers([])
    } finally {
      setLoading(false)
      setIsRetrying(false)
    }
  }, [t])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users.filter(user => !deletedUsers.includes(user.id))
    const searchLower = searchTerm.toLowerCase()
    return users.filter(
      (user) =>
        !deletedUsers.includes(user.id) &&
        (
          (user.first_name?.toLowerCase().includes(searchLower) || false) ||
          (user.last_name?.toLowerCase().includes(searchLower) || false) ||
          user.username.toLowerCase().includes(searchLower)
        )
    )
  }, [searchTerm, deletedUsers, users])

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const startIdx = (currentPage - 1) * itemsPerPage
  const paginatedUsers = filteredUsers.slice(startIdx, startIdx + itemsPerPage)

  const handleDelete = useCallback((id: string) => {
    setDeletedUsers(prev => [...prev, id])
    setShowDeleteModal(null)
    if (paginatedUsers.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }, [paginatedUsers.length, currentPage])

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }, [])

  const getFullName = useCallback((user: User) => {
    if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`
    return user.first_name || user.last_name || user.username
  }, [])

  const handleRetry = useCallback(async () => {
    setIsRetrying(true)
    await fetchUsers()
  }, [fetchUsers])

  if (loading && users.length === 0) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('users.title')}</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-2">{t('users.subtitle')}</p>
        </div>
        <div className="space-y-4">
          <div className="h-10 bg-secondary rounded-lg animate-pulse" />
          <div className="hidden md:block space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-secondary rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="md:hidden space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-secondary rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('users.title')}</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-2">{t('users.subtitle')}</p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-3 md:p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm md:text-base text-destructive font-medium">{t('users.errorLoading')}</p>
            <p className="text-xs md:text-sm text-destructive/80 mt-1">{error}</p>
          </div>
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="flex-shrink-0 p-2 hover:bg-destructive/10 rounded transition-smooth disabled:opacity-50"
            aria-label={t('users.retry')}
          >
            <RotateCcw size={18} className={isRetrying ? 'animate-spin' : ''} />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <input
          type="text"
          placeholder={t('users.search')}
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-foreground">{t('users.username')}</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">{t('users.fullName')}</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">{t('users.chatID')}</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">{t('users.balance')}</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">{t('users.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border hover:bg-secondary/50 transition-smooth">
                    <td className="px-4 py-3 text-foreground font-medium">@{user.username}</td>
                    <td className="px-4 py-3 text-foreground">{getFullName(user)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{user.chat_id}</td>
                    <td className="px-4 py-3 text-foreground font-medium">{user.balance}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="p-2 rounded hover:bg-secondary transition-smooth" aria-label={t('users.view')}>
                          <Eye size={16} className="text-muted-foreground hover:text-foreground" />
                        </button>
                        <button
                          onClick={() => setShowDeleteModal(user.id)}
                          className="p-2 rounded hover:bg-destructive/10 transition-smooth"
                          aria-label={t('users.delete')}
                        >
                          <Trash2 size={16} className="text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    {t('users.noUsers')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2">
        {paginatedUsers.length > 0 ? (
          paginatedUsers.map((user) => (
            <div key={user.id} className="bg-card border border-border rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">{getFullName(user)}</p>
                  <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">{t('users.chatID')}</p>
                  <p className="text-foreground font-medium">{user.chat_id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t('users.balance')}</p>
                  <p className="text-foreground font-medium">{user.balance}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button className="flex-1 py-2 px-2 bg-secondary rounded text-xs text-foreground hover:bg-accent transition-smooth flex items-center justify-center gap-1">
                  <Eye size={14} />
                  <span>{t('users.view')}</span>
                </button>
                <button
                  onClick={() => setShowDeleteModal(user.id)}
                  className="flex-1 py-2 px-2 bg-destructive/10 rounded text-xs text-destructive hover:bg-destructive/20 transition-smooth flex items-center justify-center gap-1"
                >
                  <Trash2 size={14} />
                  <span>{t('users.delete')}</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">{t('users.noUsers')}</div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-1 md:gap-2 flex-wrap">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-2 md:px-3 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          >
            {t('users.prev')}
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(page => {
              if (totalPages <= 5) return true
              if (page === 1 || page === totalPages) return true
              if (page >= currentPage - 1 && page <= currentPage + 1) return true
              return false
            })
            .map((page, idx, arr) => (
              <div key={page} className="flex items-center gap-1">
                {idx > 0 && arr[idx - 1] !== page - 1 && (
                  <span className="px-1 text-muted-foreground">...</span>
                )}
                <button
                  onClick={() => setCurrentPage(page)}
                  className={`px-2 md:px-3 py-2 text-sm rounded-lg transition-smooth ${
                    currentPage === page
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border text-foreground hover:bg-secondary'
                  }`}
                >
                  {page}
                </button>
              </div>
            ))}
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-2 md:px-3 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          >
            {t('users.next')}
          </button>
        </div>
      )}

      {/* Count */}
      <div className="text-center text-xs md:text-sm text-muted-foreground">
        {t('users.showing')} {paginatedUsers.length > 0 ? startIdx + 1 : 0} – {Math.min(startIdx + itemsPerPage, filteredUsers.length)} {t('users.of')} {filteredUsers.length} {t('users.users')}
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg p-4 md:p-6 max-w-sm w-full shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">{t('users.confirmDelete')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('users.deleteMessage')}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary transition-smooth"
              >
                {t('users.cancel')}
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal)}
                className="flex-1 px-4 py-2 text-sm bg-destructive text-white rounded-lg hover:opacity-90 transition-smooth"
              >
                {t('users.deleteButton')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
