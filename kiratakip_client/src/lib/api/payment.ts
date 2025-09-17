import { BaseApiClient, API_BASE_URL } from "./base"
import type { PagedResultDto } from "./common"

// Enums matching backend
export enum PaymentStatus {
  Paid = 0,
  Pending = 1,
  Late = 2,
  Partial = 3,
}

export enum PaymentMethod {
  BankTransfer = 0,
  Cash = 1,
  Other = 2,
}

// Types for Payment API matching backend DTOs
export interface PaymentDto {
  id: number
  tenantId: number
  contractId: number
  amount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  status: PaymentStatus
  description?: string
  transactionId?: string
  dueDate: string
  createdAt: string
  updatedAt?: string
  // Navigation properties
  tenantName: string
  tenantEmail: string
  contractTitle: string
  propertyTitle: string
}

export interface CreatePaymentDto {
  tenantId: number
  contractId: number
  amount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  status: PaymentStatus
  description?: string
  transactionId?: string
  dueDate?: string
}

export interface UpdatePaymentDto {
  amount?: number
  paymentDate?: string
  paymentMethod?: PaymentMethod
  status?: PaymentStatus
  description?: string
  transactionId?: string
  dueDate?: string
}

export interface PaymentSummaryDto {
  id: number
  tenantId: number
  contractId: number
  amount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  status: PaymentStatus
  description?: string
  dueDate: string
  // Navigation properties
  tenantName: string
  tenantEmail: string
  propertyTitle: string
}

export type PaginatedPaymentResponse = PagedResultDto<PaymentSummaryDto>



class PaymentApiClient extends BaseApiClient {
  async getPayments(
    token: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    status?: PaymentStatus,
    contractId?: number
  ): Promise<PaginatedPaymentResponse> {
    const params = new URLSearchParams({
      page: pageNumber.toString(),
      pageSize: pageSize.toString(),
    })
    
    if (status !== undefined) {
      params.append("status", status.toString())
    }
    
    if (contractId) {
      params.append("contractId", contractId.toString())
    }

    return this.makeRequest<PaginatedPaymentResponse>(`/api/payment?${params}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async getPaymentById(token: string, id: number): Promise<PaymentDto> {
    return this.makeRequest<PaymentDto>(`/api/payment/${id}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async createPayment(token: string, payment: CreatePaymentDto): Promise<PaymentDto> {
    return this.makeRequest<PaymentDto>("/api/payment", {
      method: "POST",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(payment),
    })
  }

  async updatePayment(token: string, id: number, payment: UpdatePaymentDto): Promise<PaymentDto> {
    return this.makeRequest<PaymentDto>(`/api/payment/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(payment),
    })
  }

  async deletePayment(token: string, id: number): Promise<void> {
    return this.makeRequest<void>(`/api/payment/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(token),
    })
  }
}

export const paymentApi = new PaymentApiClient(API_BASE_URL)
