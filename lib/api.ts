const API_BASE_URL = 'https://api-kinoizla.work.gd'
const MAX_RETRIES = 2
const TIMEOUT_MS = 10000

export async function apiCall(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('adminToken')
  
  const headers: HeadersInit = {
    ...options.headers,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let lastError: Error | null = null

  // Retry logic for network failures
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('adminToken')
          localStorage.removeItem('adminUsername')
          localStorage.removeItem('adminTokenTimestamp')
          throw new Error('Session expired. Please login again.')
        }
        throw new Error(`API Error: ${response.statusText}`)
      }

      return response.json()
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Unknown error')
      
      // Don't retry on 401 or abort
      if (lastError.message.includes('Session expired') || lastError.name === 'AbortError') {
        throw lastError
      }

      // Retry on network errors
      if (attempt < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
        continue
      }
    }
  }

  throw lastError || new Error('Failed after retries')
}

export async function getUsers() {
  return apiCall('/admin/users/all')
}

export async function getMovies() {
  return apiCall('/admin/movies/all')
}

export async function createMovie(formData: FormData) {
  const token = localStorage.getItem('adminToken')
  
  const headers: HeadersInit = {}

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let lastError: Error | null = null

  // Retry logic for network failures
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

      const response = await fetch(`${API_BASE_URL}/admin/movies/create`, {
        method: 'POST',
        headers,
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('adminToken')
          localStorage.removeItem('adminUsername')
          localStorage.removeItem('adminTokenTimestamp')
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ detail: response.statusText }))
        throw new Error(errorData.detail || `Upload failed: ${response.statusText}`)
      }

      return response.json()
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Unknown error')
      
      if (lastError.message.includes('Session expired') || lastError.name === 'AbortError') {
        throw lastError
      }

      if (attempt < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
        continue
      }
    }
  }

  throw lastError || new Error('Failed to upload movie after retries')
}
