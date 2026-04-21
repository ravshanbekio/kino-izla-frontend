'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, AlertCircle } from 'lucide-react'
import { useLanguage } from '@/context/language-context'
import { createMovie } from '@/lib/api'

export default function UploadMoviePage() {
  const router = useRouter()
  const { t } = useLanguage()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    movie_url: '',
    filmed_at: new Date().getFullYear().toString(),
    is_paid: 'true',
  })
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [generalError, setGeneralError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => { const n = { ...prev }; delete n[name]; return n })
    }
  }

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, thumbnail: t('upload.invalidFile') }))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, thumbnail: t('upload.fileSizeError') }))
      return
    }
    setThumbnailFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setThumbnailPreview(reader.result as string)
    reader.readAsDataURL(file)
    setErrors((prev) => { const n = { ...prev }; delete n.thumbnail; return n })
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.title.trim()) newErrors.title = t('upload.titleRequired')
    if (!formData.movie_url.trim()) newErrors.movie_url = t('upload.urlRequired')
    if (!thumbnailFile) newErrors.thumbnail = t('upload.thumbnailRequired')
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError(null)
    if (!validateForm()) return
    setIsSubmitting(true)
    try {
      const form = new FormData()
      form.append('title', formData.title)
      if (formData.description) form.append('description', formData.description)
      form.append('movie_url', formData.movie_url)
      if (formData.filmed_at) form.append('filmed_at', formData.filmed_at)
      form.append('is_paid', formData.is_paid)
      if (thumbnailFile) form.append('thumbnail', thumbnailFile)
      await createMovie(form)
      router.push('/movies')
    } catch (err) {
      setGeneralError(err instanceof Error ? err.message : t('upload.uploadFailed'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{t('upload.title')}</h1>
        <p className="text-sm md:text-base text-muted-foreground mt-2">{t('upload.subtitle')}</p>
      </div>

      {generalError && (
        <div className="mb-6 bg-destructive/10 border border-destructive rounded-lg p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">{t('upload.uploadFailed')}</p>
            <p className="text-xs text-destructive/80 mt-1">{generalError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {t('upload.movieTitle')} <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            className={`w-full px-3 md:px-4 py-2 text-sm md:text-base border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth ${
              errors.title ? 'border-destructive' : 'border-border'
            }`}
            placeholder={t('upload.enterTitle')}
          />
          {errors.title && <p className="text-destructive text-xs mt-1">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">{t('upload.description')}</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none transition-smooth"
            placeholder={t('upload.enterDescription')}
          />
        </div>

        {/* Movie URL */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {t('upload.movieURL')} <span className="text-destructive">*</span>
          </label>
          <input
            type="url"
            name="movie_url"
            value={formData.movie_url}
            onChange={handleInputChange}
            className={`w-full px-3 md:px-4 py-2 text-sm md:text-base border rounded-lg bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth ${
              errors.movie_url ? 'border-destructive' : 'border-border'
            }`}
            placeholder={t('upload.enterMovieURL')}
          />
          {errors.movie_url && <p className="text-destructive text-xs mt-1">{errors.movie_url}</p>}
        </div>

        {/* Year + Is Paid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{t('upload.year')}</label>
            <input
              type="text"
              name="filmed_at"
              value={formData.filmed_at}
              onChange={handleInputChange}
              className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
              placeholder={t('upload.enterYear')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('upload.paidMovie')} <span className="text-destructive">*</span>
            </label>
            <select
              name="is_paid"
              value={formData.is_paid}
              onChange={handleInputChange}
              className="w-full px-3 md:px-4 py-2 text-sm md:text-base border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-smooth"
            >
              <option value="true">{t('upload.yes')}</option>
              <option value="false">{t('upload.no')}</option>
            </select>
          </div>
        </div>

        {/* Thumbnail */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {t('upload.thumbnail')} <span className="text-destructive">*</span>
          </label>
          <input type="file" accept="image/*" onChange={handleThumbnailChange} className="hidden" id="thumbnail-input" />
          {thumbnailPreview ? (
            <div className="relative w-full h-48 sm:h-64 rounded-lg overflow-hidden border border-border">
              <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => { setThumbnailPreview(null); setThumbnailFile(null) }}
                className="absolute top-2 right-2 p-1 bg-destructive rounded-full text-white hover:opacity-90"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="thumbnail-input"
              className={`flex flex-col items-center justify-center w-full h-48 sm:h-64 border-2 border-dashed rounded-lg cursor-pointer transition-smooth bg-secondary/50 ${
                errors.thumbnail ? 'border-destructive' : 'border-border hover:border-primary'
              }`}
            >
              <div className="flex flex-col items-center justify-center py-6 gap-2">
                <Upload className="w-8 h-8 md:w-10 md:h-10 text-muted-foreground" />
                <p className="text-xs md:text-sm text-muted-foreground">{t('upload.clickUpload')}</p>
                <p className="text-xs text-muted-foreground">{t('upload.imageTypes')}</p>
              </div>
            </label>
          )}
          {errors.thumbnail && <p className="text-destructive text-xs mt-1">{errors.thumbnail}</p>}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm md:text-base border border-border rounded-lg text-foreground hover:bg-secondary transition-smooth disabled:opacity-50"
          >
            {t('upload.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm md:text-base bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
          >
            {isSubmitting ? t('upload.uploading') : t('upload.uploadButton')}
          </button>
        </div>
      </form>
    </div>
  )
}
