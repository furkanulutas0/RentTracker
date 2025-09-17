import { env } from "@/env"

export const API_BASE_URL = env.NEXT_PUBLIC_API_URL

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export class BaseApiClient {
  protected baseUrl: string
  protected defaultHeaders: HeadersInit

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
    this.defaultHeaders = {
      "Content-Type": "application/json",
    }
  }

  protected async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...options.headers,
      },
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        let errorMessage = "An error occurred"
        
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorData.title || errorMessage
        } catch {
          errorMessage = response.statusText || errorMessage
        }
        
        throw new ApiError(response.status, response.statusText, errorMessage)
      }

      // Handle No Content responses (like DELETE operations)
      if (response.status === 204 || !response.headers.get('content-type')?.includes('application/json')) {
        return undefined as T
      }

      return await response.json()
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      
      throw new ApiError(0, "Network Error", "Network request failed")
    }
  }

  protected getAuthHeaders(token: string): HeadersInit {
    return {
      Authorization: `Bearer ${token}`,
    }
  }
}
