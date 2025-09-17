// Export all API clients
export { authApi } from "./auth"
export { tenantApi } from "./tenant"
export { propertyApi } from "./property"
export { contractApi } from "./contract"
export { paymentApi } from "./payment"

// Export base classes and types
export { BaseApiClient, ApiError } from "./base"

// Export common DTOs
export type { PagedResultDto, PaginationParametersDto } from "@/lib/api/common"

// Re-export Auth types for convenience
export type { LoginDto, AuthResponseDto, RefreshTokenDto, RegisterDto } from "@/types/auth"
export { UserRole } from "@/types/auth"
export type {
  TenantDto,
  CreateTenantDto,
  UpdateTenantDto,
  TenantSummaryDto,
  PaginatedTenantResponse,
} from "./tenant"
export type {
  PropertyDto,
  CreatePropertyDto,
  UpdatePropertyDto,
  PropertySummaryDto,
  PaginatedPropertyResponse,
} from "./property"
export { PropertyType, PropertyStatus } from "./property"
export type {
  ContractDto,
  CreateContractDto,
  UpdateContractDto,
  ContractSummaryDto,
  PaginatedContractResponse,
} from "./contract"
export { ContractStatus } from "./contract"

export type {
  PaymentDto,
  CreatePaymentDto,
  UpdatePaymentDto,
  PaymentSummaryDto,
  PaginatedPaymentResponse,
} from "./payment"
export { PaymentStatus, PaymentMethod } from "./payment"
