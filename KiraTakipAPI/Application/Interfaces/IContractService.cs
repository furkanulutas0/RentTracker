using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Contract;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.Interfaces;

public interface IContractService
{
    Task<ContractDto?> GetByIdAsync(int id);
    Task<PagedResultDto<ContractSummaryDto>> GetAllAsync(PaginationParametersDto parameters);
    Task<PagedResultDto<ContractSummaryDto>> GetByPropertyAsync(int propertyId, PaginationParametersDto parameters);
    Task<PagedResultDto<ContractSummaryDto>> GetByTenantAsync(int tenantId, PaginationParametersDto parameters);
    Task<IEnumerable<ContractSummaryDto>> GetByStatusAsync(ContractStatus status);
    Task<IEnumerable<ContractSummaryDto>> GetExpiringContractsAsync(int daysAhead = 30);
    Task<IEnumerable<ContractSummaryDto>> GetExpiredContractsAsync();
    Task<ContractDto?> GetActiveContractByPropertyAsync(int propertyId);
    Task<ContractDto> CreateAsync(CreateContractDto createDto);
    Task<ContractDto?> UpdateAsync(int id, UpdateContractDto updateDto);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> RenewContractAsync(int contractId, DateTime newEndDate, decimal? newMonthlyRent = null);
    Task<bool> TerminateContractAsync(int contractId, DateTime terminationDate);
    Task<int> ProcessExpiredContractsAsync();
}