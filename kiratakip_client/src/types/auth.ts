import { z } from "zod"

// Enums from backend
export enum UserRole {
  Admin = 0,
  PropertyOwner = 1,
  Tenant = 2,
}

// Login form schema
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email adresi gereklidir")
    .email("Geçerli bir email adresi giriniz"),
  password: z.string().min(1, "Şifre gereklidir"),
})

export type LoginFormData = z.infer<typeof loginSchema>

// API DTOs
export interface LoginDto {
  email: string
  password: string
}

export interface AuthResponseDto {
  id: number
  email: string
  firstName: string
  lastName: string
  role: UserRole
  token: string
  refreshToken: string
  tokenExpiration: string
}

export interface RefreshTokenDto {
  accessToken: string
  refreshToken: string
}

export interface RegisterDto {
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
  role: UserRole
  // PropertyOwner fields
  companyName?: string
  taxNumber?: string
  address?: string
  // Tenant fields  
  tcNumber?: string
  emergencyContact?: string
}

// Auth store state
export interface AuthState {
  user: AuthResponseDto | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface AuthActions {
  login: (credentials: LoginDto) => Promise<boolean>
  logout: () => void
  refreshAuth: () => Promise<boolean>
  clearError: () => void
  setLoading: (loading: boolean) => void
}
