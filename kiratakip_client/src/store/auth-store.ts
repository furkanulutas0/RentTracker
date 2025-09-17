import { create } from "zustand"
import { persist } from "zustand/middleware"
import { authApi, ApiError } from "@/lib/api"
import type { AuthState, AuthActions, LoginDto, AuthResponseDto } from "@/types/auth"

type AuthStore = AuthState & AuthActions

const STORAGE_KEY = "kiratakip-auth"

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: true, // Start with loading true to prevent flash
      error: null,

      // Actions
      login: async (credentials: LoginDto): Promise<boolean> => {
        try {
          set({ isLoading: true, error: null })
          
          const response: AuthResponseDto = await authApi.login(credentials)
          
          set({
            user: response,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          
          return true
        } catch (error) {
          const errorMessage = error instanceof ApiError 
            ? error.message 
            : "Giriş işlemi sırasında bir hata oluştu"
          
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          })
          
          return false
        }
      },

      logout: () => {
        const state = get()
        
        // Revoke token if available (fire and forget)
        if (state.token) {
          authApi.revokeToken(state.token).catch(() => {
            // Ignore errors when revoking token on logout
          })
        }
        
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        })
      },

      refreshAuth: async (): Promise<boolean> => {
        try {
          const state = get()
          
          if (!state.refreshToken) {
            get().logout()
            return false
          }
          
          set({ isLoading: true, error: null })
          
          const response: AuthResponseDto = await authApi.refreshToken({
            refreshToken: state.refreshToken,
          })
          
          set({
            user: response,
            token: response.token,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          
          return true
        } catch (error) {
          get().logout()
          return false
        }
      },

      clearError: () => {
        set({ error: null })
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
