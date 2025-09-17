import { BaseApiClient, API_BASE_URL } from "./base"

class SyncApiClient extends BaseApiClient {
  async syncAllUsersAndTenants(token: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>("/api/sync/users-tenants", {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }

  async syncTenantWithUser(token: string, tenantId: number): Promise<{ message: string; tenant: any }> {
    return this.makeRequest<{ message: string; tenant: any }>(`/api/sync/tenant/${tenantId}/sync-with-user`, {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }

  async syncUserWithTenant(token: string, userId: number): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/api/sync/user/${userId}/sync-with-tenant`, {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }

  async ensureTenantForUser(token: string, userId: number): Promise<{ message: string; tenant: any }> {
    return this.makeRequest<{ message: string; tenant: any }>(`/api/sync/user/${userId}/ensure-tenant`, {
      method: "POST",
      headers: this.getAuthHeaders(token),
    })
  }
}

export const syncApi = new SyncApiClient(API_BASE_URL)

