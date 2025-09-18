using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Property;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Enums;
using KiraTakip.Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace KiraTakip.Infrastructure.Services;

public class PropertyService : IPropertyService
{
    private readonly IUnitOfWork _unitOfWork;

    public PropertyService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<PropertyDto?> GetByIdAsync(int id)
    {
        var property = await _unitOfWork.Properties.GetQueryable()
            .Include(p => p.Owner)
            .ThenInclude(o => o.User)
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);

        if (property == null)
            return null;

        return new PropertyDto
        {
            Id = property.Id,
            OwnerId = property.OwnerId,
            OwnerName = $"{property.Owner.User.FirstName} {property.Owner.User.LastName}",
            Title = property.Title,
            Address = property.Address,
            PropertyType = property.PropertyType,
            AreaSqm = property.AreaSqm,
            Floor = property.Floor,
            Status = property.Status,
            Photos = property.Photos,
            Description = property.Description,
            CreatedAt = property.CreatedAt,
            UpdatedAt = property.UpdatedAt
        };
    }

    public async Task<PagedResultDto<PropertySummaryDto>> GetAllAsync(PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Properties.GetQueryable()
            .Include(p => p.Owner)
            .ThenInclude(o => o.User)
            .Where(p => !p.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(p => 
                p.Title.ToLower().Contains(searchTerm) ||
                p.Address.ToLower().Contains(searchTerm) ||
                p.Owner.User.FirstName.ToLower().Contains(searchTerm) ||
                p.Owner.User.LastName.ToLower().Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "title" => parameters.SortDescending ? query.OrderByDescending(p => p.Title) : query.OrderBy(p => p.Title),
            "address" => parameters.SortDescending ? query.OrderByDescending(p => p.Address) : query.OrderBy(p => p.Address),
            "area" => parameters.SortDescending ? query.OrderByDescending(p => p.AreaSqm) : query.OrderBy(p => p.AreaSqm),
            "status" => parameters.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
            "createdate" => parameters.SortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var properties = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(p => new PropertySummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                Address = p.Address,
                PropertyType = p.PropertyType,
                Status = p.Status,
                AreaSqm = p.AreaSqm,
                OwnerName = $"{p.Owner.User.FirstName} {p.Owner.User.LastName}"
            })
            .ToListAsync();

        return new PagedResultDto<PropertySummaryDto>
        {
            Items = properties,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<PagedResultDto<PropertySummaryDto>> GetByOwnerAsync(int ownerId, PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Properties.GetQueryable()
            .Include(p => p.Owner)
            .ThenInclude(o => o.User)
            .Where(p => p.OwnerId == ownerId && !p.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(p => 
                p.Title.ToLower().Contains(searchTerm) ||
                p.Address.ToLower().Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "title" => parameters.SortDescending ? query.OrderByDescending(p => p.Title) : query.OrderBy(p => p.Title),
            "address" => parameters.SortDescending ? query.OrderByDescending(p => p.Address) : query.OrderBy(p => p.Address),
            "area" => parameters.SortDescending ? query.OrderByDescending(p => p.AreaSqm) : query.OrderBy(p => p.AreaSqm),
            "status" => parameters.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var properties = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(p => new PropertySummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                Address = p.Address,
                PropertyType = p.PropertyType,
                Status = p.Status,
                AreaSqm = p.AreaSqm,
                OwnerName = $"{p.Owner.User.FirstName} {p.Owner.User.LastName}"
            })
            .ToListAsync();

        return new PagedResultDto<PropertySummaryDto>
        {
            Items = properties,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<IEnumerable<PropertySummaryDto>> GetByStatusAsync(PropertyStatus status)
    {
        var properties = await _unitOfWork.Properties.GetQueryable()
            .Include(p => p.Owner)
            .ThenInclude(o => o.User)
            .Where(p => p.Status == status && !p.IsDeleted)
            .Select(p => new PropertySummaryDto
            {
                Id = p.Id,
                Title = p.Title,
                Address = p.Address,
                PropertyType = p.PropertyType,
                Status = p.Status,
                AreaSqm = p.AreaSqm,
                OwnerName = $"{p.Owner.User.FirstName} {p.Owner.User.LastName}"
            })
            .ToListAsync();

        return properties;
    }

    public async Task<PropertyDto> CreateAsync(CreatePropertyDto createDto)
    {
        // Find the PropertyOwner by UserId (since frontend likely sends UserId as OwnerId)
        var propertyOwner = await _unitOfWork.PropertyOwners.FirstOrDefaultAsync(po => po.UserId == createDto.OwnerId && !po.IsDeleted);
        if (propertyOwner == null)
            throw new ArgumentException("Belirtilen kullanıcı için mülk sahibi kaydı bulunamadı.");

        var property = new Property
        {
            OwnerId = propertyOwner.Id, // Use the actual PropertyOwner.Id, not UserId
            Title = createDto.Title,
            Address = createDto.Address,
            PropertyType = createDto.PropertyType,
            AreaSqm = createDto.AreaSqm,
            Floor = createDto.Floor,
            Status = createDto.Status,
            Photos = createDto.Photos,
            Description = createDto.Description,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Properties.AddAsync(property);
        await _unitOfWork.CompleteAsync();

        // Return the created property with owner information
        return await GetByIdAsync(property.Id) ?? throw new InvalidOperationException("Mülk oluşturulamadı.");
    }

    public async Task<PropertyDto?> UpdateAsync(int id, UpdatePropertyDto updateDto)
    {
        var property = await _unitOfWork.Properties.GetByIdAsync(id);
        if (property == null || property.IsDeleted)
            return null;

        property.Title = updateDto.Title;
        property.Address = updateDto.Address;
        property.PropertyType = updateDto.PropertyType;
        property.AreaSqm = updateDto.AreaSqm;
        property.Floor = updateDto.Floor;
        property.Status = updateDto.Status;
        property.Photos = updateDto.Photos;
        property.Description = updateDto.Description;
        property.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Properties.Update(property);
        await _unitOfWork.CompleteAsync();

        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var property = await _unitOfWork.Properties.GetByIdAsync(id);
        if (property == null || property.IsDeleted)
            return false;

        property.IsDeleted = true;
        property.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Properties.Update(property);
        await _unitOfWork.CompleteAsync();

        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _unitOfWork.Properties.AnyAsync(p => p.Id == id && !p.IsDeleted);
    }
}