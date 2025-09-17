using KiraTakip.Application.DTOs.Auth;
using KiraTakip.Application.DTOs.Tenant;

namespace KiraTakip.Application.Interfaces;

/// <summary>
/// Service for synchronizing data between Users and Tenants
/// </summary>
public interface IUserTenantSyncService
{
    /// <summary>
    /// Synchronizes tenant data with user data
    /// </summary>
    Task SyncTenantWithUserAsync(int userId);
    
    /// <summary>
    /// Synchronizes user data with tenant data
    /// </summary>
    Task SyncUserWithTenantAsync(int tenantId);
    
    /// <summary>
    /// Creates a tenant for an existing user
    /// </summary>
    Task<TenantDto> CreateTenantForUserAsync(int userId, CreateTenantDto createDto);
    
    /// <summary>
    /// Creates a user and tenant simultaneously
    /// </summary>
    Task<(AuthResponseDto User, TenantDto Tenant)> CreateUserAndTenantAsync(RegisterDto registerDto, CreateTenantDto createTenantDto);
    
    /// <summary>
    /// Ensures all users have corresponding tenant records
    /// </summary>
    Task SyncAllUsersAndTenantsAsync();
    
    /// <summary>
    /// Gets tenant by user ID, creating one if it doesn't exist
    /// </summary>
    Task<TenantDto?> GetOrCreateTenantByUserIdAsync(int userId);
}

