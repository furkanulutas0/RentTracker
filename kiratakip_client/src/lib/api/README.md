# KiraTakip API Client

This directory contains the API client modules for the KiraTakip application. The API is organized into separate modules for better maintainability and developer experience.

## Structure

```
api/
├── base.ts           # Base API client with common functionality
├── auth.ts           # Authentication endpoints
├── tenant.ts         # Tenant management endpoints  
├── property.ts       # Property management endpoints
├── contract.ts       # Contract management endpoints
├── payment.ts        # Payment management endpoints
├── index.ts          # Main export file
├── examples.ts       # Usage examples
└── README.md         # This file
```

## API Modules

### 🔐 Auth API (`authApi`)
Handles authentication operations:
- `login(credentials)` - User login
- `refreshToken(refreshTokenDto)` - Refresh JWT token
- `validateToken(token)` - Validate current token
- `revokeToken(token)` - Revoke/logout token

### 👥 Tenant API (`tenantApi`)
Manages tenant operations:
- `getTenants(token, pageNumber?, pageSize?, searchTerm?)` - Get paginated tenants
- `getTenantById(token, id)` - Get specific tenant
- `createTenant(token, tenant)` - Create new tenant
- `updateTenant(token, id, tenant)` - Update tenant
- `deleteTenant(token, id)` - Delete tenant

### 🏠 Property API (`propertyApi`)
Manages property operations:
- `getProperties(token, pageNumber?, pageSize?, searchTerm?)` - Get paginated properties
- `getPropertyById(token, id)` - Get specific property
- `createProperty(token, property)` - Create new property
- `updateProperty(token, id, property)` - Update property
- `deleteProperty(token, id)` - Delete property

### 📄 Contract API (`contractApi`)
Manages contract operations:
- `getContracts(token, pageNumber?, pageSize?, status?)` - Get paginated contracts
- `getContractById(token, id)` - Get specific contract
- `createContract(token, contract)` - Create new contract
- `updateContract(token, id, contract)` - Update contract
- `deleteContract(token, id)` - Delete contract
- `terminateContract(token, id)` - Terminate contract

### 💰 Payment API (`paymentApi`)
Manages payment operations:
- `getPayments(token, pageNumber?, pageSize?, status?, contractId?)` - Get paginated payments
- `getPaymentById(token, id)` - Get specific payment
- `createPayment(token, payment)` - Create new payment
- `updatePayment(token, id, payment)` - Update payment
- `deletePayment(token, id)` - Delete payment
- `markAsPaid(token, id, data)` - Mark payment as paid
- `getOverduePayments(token)` - Get overdue payments

## Usage

### Basic Import
```typescript
import { authApi, tenantApi, propertyApi, contractApi, paymentApi } from '@/lib/api'
```

### Authentication Example
```typescript
// Login
const response = await authApi.login({
  email: "user@example.com",
  password: "password123"
})

const token = response.token
```

### CRUD Operations Example
```typescript
// Get tenants with pagination
const tenants = await tenantApi.getTenants(token, 1, 10)

// Create new tenant
const newTenant = await tenantApi.createTenant(token, {
  firstName: "Ahmet",
  lastName: "Yılmaz",
  email: "ahmet@example.com",
  phoneNumber: "+90 555 123 4567",
  identityNumber: "12345678901",
  dateOfBirth: "1990-01-01"
})

// Update tenant
const updatedTenant = await tenantApi.updateTenant(token, newTenant.id, {
  phoneNumber: "+90 555 999 8888"
})
```

### Error Handling
```typescript
import { ApiError } from '@/lib/api'

try {
  const result = await tenantApi.getTenants(token)
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`API Error ${error.status}: ${error.message}`)
  } else {
    console.error('Unexpected error:', error)
  }
}
```

## TypeScript Support

All API modules are fully typed with TypeScript. Available types include:

- **Auth**: `LoginDto`, `AuthResponseDto`, `RefreshTokenDto`
- **Tenant**: `TenantDto`, `CreateTenantDto`, `TenantSummaryDto`, `PaginatedTenantResponse`
- **Property**: `PropertyDto`, `CreatePropertyDto`, `PropertySummaryDto`, `PaginatedPropertyResponse`
- **Contract**: `ContractDto`, `CreateContractDto`, `ContractSummaryDto`, `PaginatedContractResponse`, `ContractStatus`
- **Payment**: `PaymentDto`, `CreatePaymentDto`, `PaymentSummaryDto`, `PaginatedPaymentResponse`, `PaymentStatus`, `PaymentType`, `MarkAsPaidDto`

## Environment Configuration

Make sure to set the API base URL in your environment:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Error Handling

The API client includes comprehensive error handling:

- **Network errors** are caught and wrapped in `ApiError`
- **HTTP errors** are parsed to extract meaningful error messages
- **JWT token expiration** can be handled with the refresh token mechanism
- **Type safety** ensures compile-time error prevention

## Security

- All endpoints requiring authentication use Bearer token authorization
- Tokens are automatically included in request headers
- Refresh token mechanism prevents session expiration
- Environment variables keep sensitive configuration secure

## Best Practices

1. **Always handle errors** - Use try/catch blocks with API calls
2. **Type your data** - Leverage TypeScript types for better development experience
3. **Use pagination** - Don't load all data at once, use pagination parameters
4. **Check authentication** - Verify user is authenticated before making API calls
5. **Handle token refresh** - Implement automatic token refresh in your auth store
