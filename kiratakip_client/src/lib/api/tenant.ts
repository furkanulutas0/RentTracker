import { BaseApiClient, API_BASE_URL } from "@/lib/api/base"
import type { PagedResultDto } from "@/lib/api/common"

// Types for Tenant API matching backend DTOs
export interface TenantDto {
  id: number
  userId: number
  propertyId?: number
  propertyTitle: string
  firstName: string
  lastName: string
  fullName: string // computed property in backend
  tcNumber?: string
  taxNumber?: string
  phone: string
  email: string
  companyName?: string
  emergencyContact?: string
  photo?: string
  createdAt: string
  updatedAt?: string
}

export interface CreateTenantDto {
  UserId: number
  PropertyId?: number
  FirstName: string
  LastName: string
  TcNumber?: string
  TaxNumber?: string
  Phone: string
  Email: string
  CompanyName?: string
  EmergencyContact?: string
  Photo?: string
}

export interface UpdateTenantDto {
  propertyId?: number
  firstName: string
  lastName: string
  tcNumber?: string
  taxNumber?: string
  phone: string
  email: string
  companyName?: string
  emergencyContact?: string
  photo?: string
}

export interface TenantSummaryDto {
  id: number
  firstName: string
  lastName: string
  fullName: string // computed property in backend
  email: string
  phone: string
  companyName?: string
  propertyId?: number
  propertyTitle: string
}

export type PaginatedTenantResponse = PagedResultDto<TenantSummaryDto>

class TenantApiClient extends BaseApiClient {
  async getTenants(
    token: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm?: string
  ): Promise<PaginatedTenantResponse> {
    const params = new URLSearchParams({
      page: pageNumber.toString(),
      pageSize: pageSize.toString(),
    })
    
    if (searchTerm) {
      params.append("searchTerm", searchTerm)
    }

    return this.makeRequest<PaginatedTenantResponse>(`/api/tenant?${params}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async getTenantById(token: string, id: number): Promise<TenantDto> {
    return this.makeRequest<TenantDto>(`/api/tenant/${id}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async createTenant(token: string, tenant: CreateTenantDto): Promise<TenantDto> {
    return this.makeRequest<TenantDto>("/api/tenant", {
      method: "POST",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(tenant),
    })
  }

  async updateTenant(token: string, id: number, tenant: UpdateTenantDto): Promise<TenantDto> {
    return this.makeRequest<TenantDto>(`/api/tenant/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(tenant),
    })
  }

  async deleteTenant(token: string, id: number): Promise<void> {
    return this.makeRequest<void>(`/api/tenant/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(token),
    })
  }
}

export const tenantApi = new TenantApiClient(API_BASE_URL)
