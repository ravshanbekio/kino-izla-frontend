'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { Search, Trash2, Edit2, AlertCircle, RotateCcw } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/language-context'
import { getMovies } from '@/lib/api'

interface Movie {
  id: string
  title: string
  views: number
  filmed_at: string
  thumbnail: string
  is_paid: boolean
}

const API_BASE_URL = 'https://api-kinoizla.work.gd'

export default function MoviesPage() {
  const { t } = useLanguage()
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [deletedMovies, setDeletedMovies] = useState<string[]>([])
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  const itemsPerPage = 8

  // Memoized fetch function
  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getMovies()
      
      // Validate and sanitize data
      const validatedMovies = Array.isArray(data) 
        ? data.filter(movie => movie?.id && movie?.title && movie?.thumbnail) 
        : []
      setMovies(validatedMovies)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('movies.errorLoading')
      setError(errorMessage)
      setMovies([])
    } finally {
      setLoading(false)
      setIsRetrying(false)
    }
  }, [])

  // Fetch movies on mount
  useEffect(() => {
    fetchMovies()
  }, [fetchMovies])

  // Memoized filtered movies
  const filteredMovies = useMemo(() => {
    if (!searchTerm) return movies.filter(movie => !deletedMovies.includes(movie.id))
    
    const searchLower = searchTerm.toLowerCase()
    return movies.filter(
      (movie) =>
        !deletedMovies.includes(movie.id) &&
        movie.title.toLowerCase().includes(searchLower)
    )
  }, [searchTerm, deletedMovies, movies])

  // Calculate pagination
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage)
  const startIdx = (currentPage - 1) * itemsPerPage
  const paginatedMovies = filteredMovies.slice(startIdx, startIdx + itemsPerPage)

  // Memoized handlers
  const handleDelete = useCallback((id: string) => {
    setDeletedMovies(prev => [...prev, id])
    setShowDeleteModal(null)
    if (paginatedMovies.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }, [paginatedMovies.length, currentPage])

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }, [])

  const handleRetry = useCallback(async () => {
    setIsRetrying(true)
    await fetchMovies()
  }, [fetchMovies])

  const getThumbnailUrl = (thumbnail: string) => {
    return `${API_BASE_URL}/${thumbnail}`
  }

  // Loading skeleton
  if (loading && movies.length === 0) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Movies Management</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-2">Manage and monitor movie content</p>
        </div>

        <div className="space-y-4">
          <div className="h-10 bg-secondary rounded-lg animate-pulse" />
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-48 bg-secondary rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="md:hidden space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-secondary rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('movies.title')}</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-2">{t('movies.subtitle')}</p>
      </div>

      {/* Error State with Retry */}
      {error && (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-3 md:p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm md:text-base text-destructive font-medium">{t('movies.errorLoading')}</p>
            <p className="text-xs md:text-sm text-destructive/80 mt-1">{error}</p>
          </div>
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="flex-shrink-0 p-2 hover:bg-destructive/10 rounded transition-smooth disabled:opacity-50"
            aria-label="Retry"
          >
            <RotateCcw size={18} className={isRetrying ? 'animate-spin' : ''} />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground flex-shrink-0" size={18} />
        <input
          type="text"
          placeholder={t('movies.search')}
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
        />
      </div>

      {/* Movies Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
        {paginatedMovies.length > 0 ? (
          paginatedMovies.map((movie) => (
            <div key={movie.id} className="bg-card border border-border rounded-lg overflow-hidden hover:border-primary transition-smooth group">
              {/* Thumbnail */}
              <div className="relative w-full aspect-video bg-secondary overflow-hidden">
                <Image
                  src={getThumbnailUrl(movie.thumbnail)}
                  alt={movie.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement
                    img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22112%22%3E%3Crect fill=%22%23666%22 width=%22200%22 height=%22112%22/%3E%3C/svg%3E'
                  }}
                />
                {movie.is_paid && (
                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-semibold">
                    PAID
                  </div>
                )}
              </div>

              {/* Movie Info */}
              <div className="p-3 md:p-4 space-y-3">
                <div>
                  <p className="font-semibold text-foreground truncate text-sm md:text-base">{movie.title}</p>
                  <p className="text-xs text-muted-foreground">{movie.filmed_at}</p>
                </div>

                <p className="text-xs md:text-sm text-muted-foreground">{movie.views.toLocaleString()} {t('movies.views')}</p>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Link
                    href={`/edit/${movie.id}`}
                    className="flex-1 py-2 px-2 bg-secondary rounded text-xs text-foreground hover:bg-accent transition-smooth flex items-center justify-center gap-1 min-w-0"
                  >
                    <Edit2 size={14} />
                    <span className="hidden sm:inline">{t('movies.edit')}</span>
                  </Link>
                  <button
                    onClick={() => setShowDeleteModal(movie.id)}
                    className="flex-1 py-2 px-2 bg-destructive/10 rounded text-xs text-destructive hover:bg-destructive/20 transition-smooth flex items-center justify-center gap-1 min-w-0"
                  >
                    <Trash2 size={14} />
                    <span className="hidden sm:inline">{t('movies.delete')}</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <p className="text-sm md:text-base">{t('movies.noMovies')}</p>
          </div>
        )}
      </div>

      {/* Pagination - Responsive */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-1 md:gap-2 flex-wrap">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-2 md:px-3 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          >
            {t('movies.prev')}
          </button>
          
          {/* Page numbers with smart truncation */}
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
            {t('movies.next')}
          </button>
        </div>
      )}

      {/* Movie Count */}
      <div className="text-center text-xs md:text-sm text-muted-foreground">
        {t('movies.showing')} {paginatedMovies.length > 0 ? startIdx + 1 : 0} - {Math.min(startIdx + itemsPerPage, filteredMovies.length)} {t('movies.of')} {filteredMovies.length} {t('movies.movies')}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg p-4 md:p-6 max-w-sm w-full shadow-lg">
            <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">{t('movies.confirmDelete')}</h3>
            <p className="text-sm md:text-base text-muted-foreground mb-6">{t('movies.deleteMessage')}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary transition-smooth"
              >
                {t('movies.cancel')}
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal)}
                className="flex-1 px-4 py-2 text-sm bg-destructive text-white rounded-lg hover:opacity-90 transition-smooth"
              >
                {t('movies.deleteButton')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
