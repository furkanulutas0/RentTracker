"use client"

import { useEffect, useState } from "react"
import { useAuthStore } from "@/store/auth-store"
import { authApi } from "@/lib/api/auth"

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false)
  const { refreshAuth, logout, setLoading } = useAuthStore()

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true)
        
        // Check if we have persisted auth data
        const persistedData = localStorage.getItem('kiratakip-auth')
        
        if (persistedData) {
          try {
            const parsed = JSON.parse(persistedData)
            const storedToken = parsed?.state?.token
            const storedRefreshToken = parsed?.state?.refreshToken
            
            // If we have both tokens, validate them
            if (storedToken && storedRefreshToken) {
              console.log("Found stored tokens, validating...")
              
              try {
                // First, try to validate the current token (lighter operation)
                await authApi.validateToken(storedToken)
                console.log("Token is still valid")
                
                // Token is valid, but we still need to set the auth state from persisted data
                // The Zustand persistence should have already loaded the state, but let's ensure it's marked as authenticated
                // The store should already have the user data from persistence
              } catch (validateError) {
                console.log("Token validation failed, attempting refresh...")
                
                // If validation fails, try to refresh the token
                const refreshSuccess = await refreshAuth()
                if (!refreshSuccess) {
                  console.log("Token refresh also failed, logging out")
                  logout()
                } else {
                  console.log("Token refresh successful")
                }
              }
            } else {
              // If incomplete auth data, clear everything
              console.log("Incomplete auth state found, clearing...")
              logout()
            }
          } catch (parseError) {
            console.error("Failed to parse persisted auth data:", parseError)
            logout()
          }
        } else {
          // No persisted data, ensure clean state
          console.log("No persisted auth data found")
          logout()
        }
        
        setIsInitialized(true)
      } catch (error) {
        console.error("Auth initialization error:", error)
        logout()
        setIsInitialized(true)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [refreshAuth, logout, setLoading]) // Add dependencies

  // Show loading spinner during auth initialization
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return <>{children}</>
}
