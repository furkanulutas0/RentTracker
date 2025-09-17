using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Property;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.Interfaces;

public interface IPropertyService
{
    Task<PropertyDto?> GetByIdAsync(int id);
    Task<PagedResultDto<PropertySummaryDto>> GetAllAsync(PaginationParametersDto parameters);
    Task<PagedResultDto<PropertySummaryDto>> GetByOwnerAsync(int ownerId, PaginationParametersDto parameters);
    Task<IEnumerable<PropertySummaryDto>> GetByStatusAsync(PropertyStatus status);
    Task<PropertyDto> CreateAsync(CreatePropertyDto createDto);
    Task<PropertyDto?> UpdateAsync(int id, UpdatePropertyDto updateDto);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
}