import { BaseApiClient, API_BASE_URL } from "./base"
import type { PagedResultDto } from "./common"

// Enums
export enum ContractStatus {
  Draft = 0,
  Active = 1,
  Expired = 2,
  Terminated = 3,
}

// Types for Contract API matching backend DTOs
export interface ContractDto {
  id: number
  propertyId: number
  propertyTitle: string
  propertyAddress: string
  tenantId: number
  tenantName: string
  tenantEmail: string
  startDate: string
  endDate: string
  monthlyRent: number
  deposit: number
  annualIncreaseRate: number
  paymentDay: number
  contractFile?: string
  status: ContractStatus
  createdAt: string
  updatedAt?: string
  // Calculated properties
  contractDurationDays: number
  isExpired: boolean
  isExpiringSoon: boolean
}

export interface CreateContractDto {
  propertyId: number
  tenantId: number
  startDate: string
  endDate: string
  monthlyRent: number
  deposit: number
  annualIncreaseRate: number
  paymentDay: number
  contractFile?: string
  status: ContractStatus
}

export interface UpdateContractDto {
  startDate: string
  endDate: string
  monthlyRent: number
  deposit: number
  annualIncreaseRate: number
  paymentDay: number
  contractFile?: string
  status: ContractStatus
}

export interface ContractSummaryDto {
  id: number
  propertyId: number
  propertyTitle: string
  propertyAddress: string
  tenantId: number
  tenantName: string
  tenantEmail: string
  startDate: string
  endDate: string
  monthlyRent: number
  status: ContractStatus
  // Calculated properties
  isExpired: boolean
  isExpiringSoon: boolean
  daysUntilExpiry: number
  remainingDays: number
}

export type PaginatedContractResponse = PagedResultDto<ContractSummaryDto>

class ContractApiClient extends BaseApiClient {
  async getContracts(
    token: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    status?: ContractStatus
  ): Promise<PaginatedContractResponse> {
    const params = new URLSearchParams({
      page: pageNumber.toString(),
      pageSize: pageSize.toString(),
    })
    
    if (status !== undefined) {
      params.append("status", status.toString())
    }

    return this.makeRequest<PaginatedContractResponse>(`/api/contract?${params}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async getContractById(token: string, id: number): Promise<ContractDto> {
    return this.makeRequest<ContractDto>(`/api/contract/${id}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async createContract(token: string, contract: CreateContractDto): Promise<ContractDto> {
    return this.makeRequest<ContractDto>("/api/contract", {
      method: "POST",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(contract),
    })
  }

  async updateContract(token: string, id: number, contract: UpdateContractDto): Promise<ContractDto> {
    return this.makeRequest<ContractDto>(`/api/contract/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(contract),
    })
  }

  async deleteContract(token: string, id: number): Promise<void> {
    return this.makeRequest<void>(`/api/contract/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(token),
    })
  }

  async terminateContract(token: string, id: number): Promise<ContractDto> {
    return this.makeRequest<ContractDto>(`/api/contract/${id}/terminate`, {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }

  async getActiveContractByProperty(token: string, propertyId: number): Promise<ContractDto | null> {
    try {
      return this.makeRequest<ContractDto>(`/api/contract/property/${propertyId}/active`, {
        method: "GET",
        headers: this.getAuthHeaders(token),
      })
    } catch (error: any) {
      // If 404, return null (no active contract)
      if (error.status === 404) {
        return null
      }
      throw error
    }
  }
}

export const contractApi = new ContractApiClient(API_BASE_URL)
