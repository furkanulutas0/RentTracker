using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Tenant;

namespace KiraTakip.Application.Interfaces;

public interface ITenantService
{
    Task<TenantDto?> GetByIdAsync(int id);
    Task<PagedResultDto<TenantSummaryDto>> GetAllAsync(PaginationParametersDto parameters);
    Task<PagedResultDto<TenantSummaryDto>> GetByPropertyAsync(int propertyId, PaginationParametersDto parameters);
    Task<TenantDto?> GetByUserIdAsync(int userId);
    Task<TenantDto?> GetByEmailAsync(string email);
    Task<IEnumerable<TenantSummaryDto>> GetUnassignedTenantsAsync();
    Task<TenantDto> CreateAsync(CreateTenantDto createDto);
    Task<TenantDto?> UpdateAsync(int id, UpdateTenantDto updateDto);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> AssignToPropertyAsync(int tenantId, int propertyId);
    Task<bool> UnassignFromPropertyAsync(int tenantId);
}