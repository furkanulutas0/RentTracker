import { BaseApiClient, API_BASE_URL } from "@/lib/api/base"
import type { PagedResultDto } from "@/lib/api/common"

// Enums matching backend
export enum PropertyType {
  Shop = 0,
  Office = 1,
  Warehouse = 2,
  Apartment = 3,
}

export enum PropertyStatus {
  Available = 0,
  Rented = 1,
  Empty = 2,
  Maintenance = 3,
}

// Types for Property API matching backend DTOs
export interface PropertyDto {
  id: number
  ownerId: number
  ownerName: string
  title: string
  address: string
  propertyType: PropertyType
  areaSqm: number
  floor: number
  status: PropertyStatus
  photos?: string // JSON string representation of photo URLs array
  description?: string
  createdAt: string
  updatedAt?: string
}

export interface CreatePropertyDto {
  OwnerId: number
  Title: string
  Address: string
  PropertyType: PropertyType
  AreaSqm: number
  Floor: number
  Status: PropertyStatus
  Description?: string
  Photos?: string // JSON string representation of photo URLs array
}

export interface UpdatePropertyDto {
  title: string
  address: string
  propertyType: PropertyType
  areaSqm: number
  floor: number
  status: PropertyStatus
  description?: string
  photos?: string // JSON string representation of photo URLs array
}

export interface PropertySummaryDto {
  id: number
  title: string
  address: string
  propertyType: PropertyType
  status: PropertyStatus
  areaSqm: number
  ownerName: string
}

export type PaginatedPropertyResponse = PagedResultDto<PropertySummaryDto>

class PropertyApiClient extends BaseApiClient {
  async getProperties(
    token: string,
    pageNumber: number = 1,
    pageSize: number = 10,
    searchTerm?: string
  ): Promise<PaginatedPropertyResponse> {
    const params = new URLSearchParams({
      page: pageNumber.toString(),
      pageSize: pageSize.toString(),
    })
    
    if (searchTerm) {
      params.append("searchTerm", searchTerm)
    }

    return this.makeRequest<PaginatedPropertyResponse>(`/api/property?${params}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }

  async getPropertyById(token: string, id: number): Promise<PropertyDto> {
    return this.makeRequest<PropertyDto>(`/api/property/${id}`, {
      method: "GET",
      headers: this.getAuthHeaders(token),
    })
  }
  async createProperty(token: string, createDto: CreatePropertyDto): Promise<PropertyDto> {
    return this.makeRequest<PropertyDto>("/api/property", {
      method: "POST",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(createDto),
    })
  }

  async updateProperty(token: string, id: number, property: UpdatePropertyDto): Promise<PropertyDto> {
    return this.makeRequest<PropertyDto>(`/api/property/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(property),
    })
  }

  async deleteProperty(token: string, id: number): Promise<void> {
    return this.makeRequest<void>(`/api/property/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(token),
    })
  }
}

export const propertyApi = new PropertyApiClient(API_BASE_URL)
