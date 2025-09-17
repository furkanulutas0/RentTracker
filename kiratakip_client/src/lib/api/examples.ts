/**
 * API Usage Examples
 * 
 * This file shows how to use the different API modules.
 * These examples assume you have a valid JWT token.
 */

import { 
  authApi, 
  tenantApi, 
  propertyApi, 
  contractApi, 
  paymentApi,
  type CreateTenantDto,
  type CreatePropertyDto,
  type CreateContractDto,
  type CreatePaymentDto
} from "./index"

import { ContractStatus } from "@/lib/api/contract"
import { PaymentStatus, PaymentMethod } from "@/lib/api/payment"
import { PropertyType, PropertyStatus } from "@/lib/api/property"

// Example: Authentication
export async function loginExample() {
  try {
    const response = await authApi.login({
      email: "user@example.com",
      password: "password123"
    })
    
    console.log("Login successful:", response)
    return response.token
  } catch (error) {
    console.error("Login failed:", error)
    throw error
  }
}

// Example: Tenant Management
export async function tenantExample(token: string) {
  try {
    // Get all tenants
    const tenants = await tenantApi.getTenants(token, 1, 10)
    console.log("Tenants:", tenants)

    // Create a new tenant
    const newTenant: CreateTenantDto = {
      userId: 1, // Should be actual user ID
      firstName: "Ahmet",
      lastName: "Yılmaz",
      email: "ahmet@example.com",
      phone: "+90 555 123 4567",
      tcNumber: "12345678901",
      emergencyContact: "Fatma Yılmaz - +90 555 765 4321"
    }
    
    const createdTenant = await tenantApi.createTenant(token, newTenant)
    console.log("Created tenant:", createdTenant)

    // Get tenant by ID
    const tenant = await tenantApi.getTenantById(token, createdTenant.id)
    console.log("Tenant details:", tenant)

    return createdTenant
  } catch (error) {
    console.error("Tenant operations failed:", error)
    throw error
  }
}

// Example: Property Management
export async function propertyExample(token: string) {
  try {
    // Get all properties
    const properties = await propertyApi.getProperties(token, 1, 10)
    console.log("Properties:", properties)

    // Create a new property
    const newProperty: CreatePropertyDto = {
      ownerId: 1, // Should be actual owner ID
      title: "Modern Ofis",
      description: "Merkezi konumda, modern ofis",
      address: "Atatürk Cad. No: 123, Kadıköy, İstanbul",
      propertyType: PropertyType.Office,
      areaSqm: 85,
      floor: 3,
      status: PropertyStatus.Available
    }
    
    const createdProperty = await propertyApi.createProperty(token, newProperty)
    console.log("Created property:", createdProperty)

    return createdProperty
  } catch (error) {
    console.error("Property operations failed:", error)
    throw error
  }
}

// Example: Contract Management
export async function contractExample(token: string, propertyId: number, tenantId: number) {
  try {
    // Get all contracts
    const contracts = await contractApi.getContracts(token, 1, 10)
    console.log("Contracts:", contracts)

    // Create a new contract
    const newContract: CreateContractDto = {
      propertyId,
      tenantId,
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      monthlyRent: 8500,
      deposit: 17000,
      annualIncreaseRate: 15.0,
      paymentDay: 5,
      status: ContractStatus.Active
    }
    
    const createdContract = await contractApi.createContract(token, newContract)
    console.log("Created contract:", createdContract)

    // Get active contracts only
    const activeContracts = await contractApi.getContracts(token, 1, 10, ContractStatus.Active)
    console.log("Active contracts:", activeContracts)

    return createdContract
  } catch (error) {
    console.error("Contract operations failed:", error)
    throw error
  }
}

// Example: Payment Management
export async function paymentExample(token: string, contractId: number, tenantId: number) {
  try {
    // Get all payments
    const payments = await paymentApi.getPayments(token, 1, 10)
    console.log("Payments:", payments)

    // Create a new payment
    const newPayment: CreatePaymentDto = {
      tenantId,
      contractId,
      amount: 8500,
      paymentDate: "2024-02-05",
      paymentMethod: PaymentMethod.BankTransfer,
      status: PaymentStatus.Pending,
      description: "Şubat ayı kira ödemesi"
    }
    
    const createdPayment = await paymentApi.createPayment(token, newPayment)
    console.log("Created payment:", createdPayment)

    // Mark payment as paid by updating it
    const paidPayment = await paymentApi.updatePayment(token, createdPayment.id, {
      status: PaymentStatus.Paid,
      paymentDate: "2024-02-05"
    })
    console.log("Marked as paid:", paidPayment)

    // Get pending payments only
    const pendingPayments = await paymentApi.getPayments(token, 1, 10, PaymentStatus.Pending)
    console.log("Pending payments:", pendingPayments)

    // Get late payments only
    const latePayments = await paymentApi.getPayments(token, 1, 10, PaymentStatus.Late)
    console.log("Late payments:", latePayments)

    return createdPayment
  } catch (error) {
    console.error("Payment operations failed:", error)
    throw error
  }
}

// Complete workflow example
export async function completeWorkflowExample() {
  try {
    // 1. Login
    const token = await loginExample()
    
    // 2. Create tenant
    const tenant = await tenantExample(token)
    
    // 3. Create property
    const property = await propertyExample(token)
    
    // 4. Create contract
    const contract = await contractExample(token, property.id, tenant.id)
    
    // 5. Create and manage payments
    const payment = await paymentExample(token, contract.id, tenant.id)
    
    console.log("Complete workflow finished successfully!")
    
    return {
      tenant,
      property,
      contract,
      payment
    }
  } catch (error) {
    console.error("Workflow failed:", error)
    throw error
  }
}
    