import { BaseApiClient, API_BASE_URL } from "./base"
import type { LoginDto, AuthResponseDto, RefreshTokenDto, RegisterDto } from "@/types/auth"

class AuthApiClient extends BaseApiClient {
  async login(credentials: LoginDto): Promise<AuthResponseDto> {
    return this.makeRequest<AuthResponseDto>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthResponseDto> {
    return this.makeRequest<AuthResponseDto>("/api/auth/refresh-token", {
      method: "POST",
      body: JSON.stringify(refreshTokenDto),
    })
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.makeRequest<AuthResponseDto>("/api/auth/register", {
      method: "POST", 
      body: JSON.stringify(registerDto),
    })
  }

  async validateToken(token: string): Promise<{
    isValid: boolean
    userId: string
    email: string
    role: string
    name: string
  }> {
    return this.makeRequest("/api/auth/validate", {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async revokeToken(token: string): Promise<{ message: string }> {
    return this.makeRequest("/api/auth/revoke-token", {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }
}

export const authApi = new AuthApiClient(API_BASE_URL)
