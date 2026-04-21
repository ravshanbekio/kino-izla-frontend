'use client'

import { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Upload, X } from 'lucide-react'
import { useLanguage } from '@/context/language-context'

const MOVIES_DATA: Record<number, any> = {
  1: { id: 1, title: 'Inception', description: 'A skilled thief who steals corporate secrets.', category: 'Sci-Fi', year: 2010, duration: 148, imdbRating: 8.8 },
  2: { id: 2, title: 'The Matrix', description: 'A computer programmer discovers reality is a simulation.', category: 'Action', year: 1999, duration: 136, imdbRating: 8.7 },
  3: { id: 3, title: 'Interstellar', description: 'Explorers travel through a wormhole in space.', category: 'Sci-Fi', year: 2014, duration: 169, imdbRating: 8.6 },
}

export default function EditMoviePage() {
  const router = useRouter()
  const params = useParams()
  const { t } = useLanguage()
  const movieId = parseInt(params.id as string)
  const movie = MOVIES_DATA[movieId]

  const [formData, setFormData] = useState({
    title: movie?.title || '',
    description: movie?.description || '',
    category: movie?.category || 'Action',
    year: movie?.year || new Date().getFullYear(),
    duration: movie?.duration || '',
    imdbRating: movie?.imdbRating || '',
  })
  const [posterPreview, setPosterPreview] = useState<string | null>('🎬')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const categories = ['Action', 'Drama', 'Sci-Fi', 'Comedy', 'Thriller', 'Horror', 'Romance']

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'year' || name === 'duration' ? parseInt(value) || '' : value,
    }))
  }

  const handlePosterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setPosterPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setVideoFile(file)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.title.trim()) newErrors.title = t('edit.titleRequired')
    if (!formData.description.trim()) newErrors.description = t('edit.urlRequired')
    if (!formData.duration) newErrors.duration = t('edit.urlRequired')
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)
    router.push('/movies')
  }

  const handleDelete = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)
    router.push('/movies')
  }

  if (!movie) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">{t('edit.title')} — topilmadi</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-smooth"
          >
            {t('edit.cancel')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('edit.title')}</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-2">{t('edit.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {t('edit.movieTitle')} <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            className={`w-full px-3 md:px-4 py-2 text-sm md:text-base border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth ${
              errors.title ? 'border-destructive' : 'border-border'
            }`}
            placeholder={t('edit.enterTitle')}
          />
          {errors.title && <p className="text-destructive text-xs mt-1">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">{t('edit.description')}</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none transition-smooth"
            placeholder={t('edit.enterDescription')}
          />
        </div>

        {/* Grid: Category, Year, Duration, IMDb */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{t('edit.year')}</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{t('edit.year')}</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleInputChange}
              className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
              placeholder={t('edit.enterYear')}
            />
          </div>
        </div>

        {/* Poster */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">{t('edit.thumbnail')}</label>
          <input type="file" accept="image/*" onChange={handlePosterChange} className="hidden" id="poster-input" />
          {posterPreview && posterPreview.length > 2 ? (
            <div className="relative w-full h-48 sm:h-64 rounded-lg overflow-hidden border border-border">
              <img src={posterPreview} alt="Poster" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                className="absolute top-2 right-2 p-1 bg-destructive rounded-full text-white hover:opacity-90"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="poster-input"
              className="flex flex-col items-center justify-center w-full h-48 sm:h-64 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-smooth bg-secondary/50"
            >
              <div className="flex flex-col items-center gap-2 py-6">
                <Upload className="w-8 h-8 md:w-10 md:h-10 text-muted-foreground" />
                <p className="text-xs md:text-sm text-muted-foreground">{t('edit.clickUpload')}</p>
              </div>
            </label>
          )}
        </div>

        {/* Video */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">{t('edit.movieURL')}</label>
          <input type="file" accept="video/*" onChange={handleVideoChange} className="hidden" id="video-input" />
          {videoFile ? (
            <div className="p-4 border border-border rounded-lg bg-secondary/50 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{videoFile.name}</p>
                <p className="text-xs text-muted-foreground">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button type="button" onClick={() => setVideoFile(null)} className="p-1 hover:bg-destructive/10 rounded transition-smooth">
                <X size={18} className="text-destructive" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="video-input"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-smooth bg-secondary/50"
            >
              <div className="flex flex-col items-center gap-2 py-4">
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-xs md:text-sm text-muted-foreground">{t('edit.clickUpload')}</p>
              </div>
            </label>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary transition-smooth disabled:opacity-50"
          >
            {t('edit.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          >
            {isSubmitting ? t('edit.saving') : t('edit.saveButton')}
          </button>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm bg-destructive text-white rounded-lg font-medium hover:opacity-90 disabled:opacity-50 transition-smooth"
          >
            {t('edit.delete')}
          </button>
        </div>
      </form>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg p-4 md:p-6 max-w-sm w-full shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">{t('edit.confirmDelete')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('edit.deleteMessage')}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-secondary transition-smooth"
              >
                {t('edit.cancel')}
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-sm bg-destructive text-white rounded-lg hover:opacity-90 transition-smooth"
              >
                {t('edit.deleteConfirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
