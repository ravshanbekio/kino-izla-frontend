'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface AuthContextType {
  isAuthenticated: boolean
  user: { username: string } | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const API_BASE_URL = 'https://api-kinoizla.work.gd'
const TOKEN_EXPIRY_TIME = 60 * 60 * 1000 // 60 minutes in milliseconds

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<{ username: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tokenExpiryTimer, setTokenExpiryTimer] = useState<NodeJS.Timeout | null>(null)

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    const username = localStorage.getItem('adminUsername')
    const tokenTimestamp = localStorage.getItem('adminTokenTimestamp')

    if (token && username && tokenTimestamp) {
      const elapsedTime = Date.now() - parseInt(tokenTimestamp)
      
      if (elapsedTime < TOKEN_EXPIRY_TIME) {
        setIsAuthenticated(true)
        setUser({ username })
        
        // Set timer for remaining expiry time
        const remainingTime = TOKEN_EXPIRY_TIME - elapsedTime
        scheduleTokenExpiry(remainingTime)
      } else {
        // Token expired
        logout()
      }
    }
  }, [])

  const scheduleTokenExpiry = (timeInMs: number) => {
    if (tokenExpiryTimer) {
      clearTimeout(tokenExpiryTimer)
    }
    
    const timer = setTimeout(() => {
      logout()
      router.push('/login')
    }, timeInMs)
    
    setTokenExpiryTimer(timer)
  }

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('username', username)
      formData.append('password', password)

      const response = await fetch(`${API_BASE_URL}/admin/auth/token`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Invalid credentials' }))
        setError(errorData.detail || 'Invalid username or password')
        setIsLoading(false)
        return false
      }

      const data = await response.json()
      const token = data.access_token || data.token

      if (!token) {
        setError('No token received from server')
        setIsLoading(false)
        return false
      }

      // Store token and user info
      localStorage.setItem('adminToken', token)
      localStorage.setItem('adminUsername', username)
      localStorage.setItem('adminTokenTimestamp', Date.now().toString())

      setIsAuthenticated(true)
      setUser({ username })

      // Schedule token expiry
      scheduleTokenExpiry(TOKEN_EXPIRY_TIME)

      setIsLoading(false)
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during login'
      setError(errorMessage)
      setIsLoading(false)
      return false
    }
  }

  const logout = () => {
    if (tokenExpiryTimer) {
      clearTimeout(tokenExpiryTimer)
    }
    
    setIsAuthenticated(false)
    setUser(null)
    setError(null)
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    localStorage.removeItem('adminTokenTimestamp')
    localStorage.removeItem('rememberMe')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
