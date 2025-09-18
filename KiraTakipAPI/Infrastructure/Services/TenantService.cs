using KiraTakip.Application.DTOs.Auth;
using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Tenant;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace KiraTakip.Infrastructure.Services;

public class TenantService : ITenantService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuthService authService;

    public TenantService(IUnitOfWork unitOfWork, IAuthService authService)
    {
        _unitOfWork = unitOfWork;
        this.authService = authService;
    }

    public async Task<TenantDto?> GetByIdAsync(int id)
    {
        var tenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .Include(t => t.Property)
            .FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted);

        if (tenant == null)
            return null;

        return new TenantDto
        {
            Id = tenant.Id,
            UserId = tenant.UserId,
            PropertyId = tenant.PropertyId,
            PropertyTitle = tenant.Property?.Title ?? string.Empty,
            FirstName = tenant.FirstName,
            LastName = tenant.LastName,
            TcNumber = tenant.TcNumber,
            TaxNumber = tenant.TaxNumber,
            Phone = tenant.Phone,
            Email = tenant.Email,
            CompanyName = tenant.CompanyName,
            EmergencyContact = tenant.EmergencyContact,
            Photo = tenant.Photo,
            CreatedAt = tenant.CreatedAt,
            UpdatedAt = tenant.UpdatedAt
        };
    }

    public async Task<PagedResultDto<TenantSummaryDto>> GetAllAsync(PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.Property)
            .Where(t => !t.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(t => 
                t.FirstName.ToLower().Contains(searchTerm) ||
                t.LastName.ToLower().Contains(searchTerm) ||
                t.Email.ToLower().Contains(searchTerm) ||
                t.Phone.Contains(searchTerm) ||
                (t.CompanyName != null && t.CompanyName.ToLower().Contains(searchTerm)));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "firstname" => parameters.SortDescending ? query.OrderByDescending(t => t.FirstName) : query.OrderBy(t => t.FirstName),
            "lastname" => parameters.SortDescending ? query.OrderByDescending(t => t.LastName) : query.OrderBy(t => t.LastName),
            "email" => parameters.SortDescending ? query.OrderByDescending(t => t.Email) : query.OrderBy(t => t.Email),
            "company" => parameters.SortDescending ? query.OrderByDescending(t => t.CompanyName) : query.OrderBy(t => t.CompanyName),
            "createdate" => parameters.SortDescending ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt),
            _ => query.OrderByDescending(t => t.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        Console.WriteLine($"DEBUG: GetAllAsync found {totalCount} non-deleted tenants");
        
        var tenants = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(t => new TenantSummaryDto
            {
                Id = t.Id,
                FirstName = t.FirstName,
                LastName = t.LastName,
                Email = t.Email,
                Phone = t.Phone,
                CompanyName = t.CompanyName,
                PropertyId = t.PropertyId,
                PropertyTitle = t.Property != null ? t.Property.Title : string.Empty
            })
            .ToListAsync();
            
        Console.WriteLine($"DEBUG: Returning {tenants.Count} tenants for page {parameters.Page}");

        return new PagedResultDto<TenantSummaryDto>
        {
            Items = tenants,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<PagedResultDto<TenantSummaryDto>> GetByPropertyAsync(int propertyId, PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.Property)
            .Where(t => t.PropertyId == propertyId && !t.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(t => 
                t.FirstName.ToLower().Contains(searchTerm) ||
                t.LastName.ToLower().Contains(searchTerm) ||
                t.Email.ToLower().Contains(searchTerm) ||
                t.Phone.Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "firstname" => parameters.SortDescending ? query.OrderByDescending(t => t.FirstName) : query.OrderBy(t => t.FirstName),
            "lastname" => parameters.SortDescending ? query.OrderByDescending(t => t.LastName) : query.OrderBy(t => t.LastName),
            "email" => parameters.SortDescending ? query.OrderByDescending(t => t.Email) : query.OrderBy(t => t.Email),
            _ => query.OrderByDescending(t => t.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var tenants = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(t => new TenantSummaryDto
            {
                Id = t.Id,
                FirstName = t.FirstName,
                LastName = t.LastName,
                Email = t.Email,
                Phone = t.Phone,
                CompanyName = t.CompanyName,
                PropertyId = t.PropertyId,
                PropertyTitle = t.Property != null ? t.Property.Title : string.Empty
            })
            .ToListAsync();

        return new PagedResultDto<TenantSummaryDto>
        {
            Items = tenants,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<TenantDto?> GetByUserIdAsync(int userId)
    {
        var tenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .Include(t => t.Property)
            .FirstOrDefaultAsync(t => t.UserId == userId && !t.IsDeleted);

        if (tenant == null)
            return null;

        return new TenantDto
        {
            Id = tenant.Id,
            UserId = tenant.UserId,
            PropertyId = tenant.PropertyId,
            PropertyTitle = tenant.Property?.Title ?? string.Empty,
            FirstName = tenant.FirstName,
            LastName = tenant.LastName,
            TcNumber = tenant.TcNumber,
            TaxNumber = tenant.TaxNumber,
            Phone = tenant.Phone,
            Email = tenant.Email,
            CompanyName = tenant.CompanyName,
            EmergencyContact = tenant.EmergencyContact,
            Photo = tenant.Photo,
            CreatedAt = tenant.CreatedAt,
            UpdatedAt = tenant.UpdatedAt
        };
    }

    public async Task<TenantDto?> GetByEmailAsync(string email)
    {
        var tenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .Include(t => t.Property)
            .FirstOrDefaultAsync(t => t.Email.ToLower() == email.ToLower() && !t.IsDeleted);

        if (tenant == null)
            return null;

        return new TenantDto
        {
            Id = tenant.Id,
            UserId = tenant.UserId,
            PropertyId = tenant.PropertyId,
            PropertyTitle = tenant.Property?.Title ?? string.Empty,
            FirstName = tenant.FirstName,
            LastName = tenant.LastName,
            TcNumber = tenant.TcNumber,
            TaxNumber = tenant.TaxNumber,
            Phone = tenant.Phone,
            Email = tenant.Email,
            CompanyName = tenant.CompanyName,
            EmergencyContact = tenant.EmergencyContact,
            Photo = tenant.Photo,
            CreatedAt = tenant.CreatedAt,
            UpdatedAt = tenant.UpdatedAt
        };
    }

    public async Task<IEnumerable<TenantSummaryDto>> GetUnassignedTenantsAsync()
    {
        var tenants = await _unitOfWork.Tenants.GetQueryable()
            .Where(t => t.PropertyId == null && !t.IsDeleted)
            .Select(t => new TenantSummaryDto
            {
                Id = t.Id,
                FirstName = t.FirstName,
                LastName = t.LastName,
                Email = t.Email,
                Phone = t.Phone,
                CompanyName = t.CompanyName,
                PropertyId = null,
                PropertyTitle = string.Empty
            })
            .ToListAsync();

        return tenants;
    }

    public Task<String> GeneratePassword()
    {
        string genPassword =  Guid.NewGuid().ToString().Substring(1, 8);
        return Task.FromResult(genPassword);
    }

    public async Task<TenantDto> CreateAsync(CreateTenantDto createDto)
    {
        Console.WriteLine($"DEBUG: TenantService.CreateAsync called with UserId: {createDto.UserId}, Email: {createDto.Email}");
        // Check if user exists by UserId first
        if (createDto.UserId > 0)
        {
            var userExists = await _unitOfWork.Users.AnyAsync(u => u.Id == createDto.UserId && !u.IsDeleted);
            if (!userExists)
            {
                throw new ArgumentException("Belirtilen kullanıcı bulunamadı.");
            }
        }
        else
        {
            // If UserId not provided, check by email and create user if needed
            var existingUser = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == createDto.Email && !u.IsDeleted);
            if (existingUser != null)
            {
                createDto.UserId = existingUser.Id;
            }
            else
            {
                // Create user first
                var registerDto = new RegisterDto
                {
                    Email = createDto.Email,
                    Password = await GeneratePassword(),
                    FirstName = createDto.FirstName,
                    LastName = createDto.LastName,
                    PhoneNumber = createDto.Phone,
                    Role = Core.Enums.UserRole.Tenant,
                    TcNumber = createDto.TcNumber,
                    TaxNumber = createDto.TaxNumber,
                    Address = null,
                    EmergencyContact = createDto.EmergencyContact
                };

                var userResponse = await authService.RegisterAsync(registerDto);
                if (userResponse == null)
                {
                    throw new Exception("Kullanıcı oluşturulurken hata oluştu!");
                }
                createDto.UserId = userResponse.Id;
            }
        }

        // Verify property exists if provided
        if (createDto.PropertyId.HasValue)
        {
            var propertyExists = await _unitOfWork.Properties.AnyAsync(p => p.Id == createDto.PropertyId.Value && !p.IsDeleted);
            if (!propertyExists)
                throw new ArgumentException("Belirtilen mülk bulunamadı.");
        }

        // Check if tenant already exists for this user
        var existingTenant = await _unitOfWork.Tenants.FirstOrDefaultAsync(t => t.UserId == createDto.UserId && !t.IsDeleted);
        Console.WriteLine($"DEBUG: TenantService.CreateAsync - UserId: {createDto.UserId}, Existing tenant found: {existingTenant != null}");
        
        if (existingTenant != null)
        {
            // If tenant already exists, update it with the new information instead of throwing error
            Console.WriteLine($"DEBUG: TenantService.CreateAsync - Updating existing tenant ID: {existingTenant.Id}");
            
            // Update existing tenant with new data
            existingTenant.PropertyId = createDto.PropertyId;
            existingTenant.FirstName = createDto.FirstName;
            existingTenant.LastName = createDto.LastName;
            existingTenant.TcNumber = createDto.TcNumber;
            existingTenant.TaxNumber = createDto.TaxNumber;
            existingTenant.Phone = createDto.Phone;
            existingTenant.Email = createDto.Email;
            existingTenant.CompanyName = createDto.CompanyName;
            existingTenant.EmergencyContact = createDto.EmergencyContact;
            existingTenant.Photo = createDto.Photo;
            existingTenant.UpdatedAt = DateTime.UtcNow;
            
            _unitOfWork.Tenants.Update(existingTenant);
            await _unitOfWork.CompleteAsync();
            
            // Return the updated tenant as DTO
            return new TenantDto
            {
                Id = existingTenant.Id,
                UserId = existingTenant.UserId,
                PropertyId = existingTenant.PropertyId,
                PropertyTitle = existingTenant.PropertyId.HasValue ? 
                    (await _unitOfWork.Properties.FirstOrDefaultAsync(p => p.Id == existingTenant.PropertyId.Value))?.Title ?? "" : "",
                FirstName = existingTenant.FirstName,
                LastName = existingTenant.LastName,
                TcNumber = existingTenant.TcNumber,
                TaxNumber = existingTenant.TaxNumber,
                Phone = existingTenant.Phone,
                Email = existingTenant.Email,
                CompanyName = existingTenant.CompanyName,
                EmergencyContact = existingTenant.EmergencyContact,
                Photo = existingTenant.Photo,
                CreatedAt = existingTenant.CreatedAt,
                UpdatedAt = existingTenant.UpdatedAt
            };
        }

        var tenant = new Tenant
        {
            UserId = createDto.UserId,
            PropertyId = createDto.PropertyId,
            FirstName = createDto.FirstName,
            LastName = createDto.LastName,
            TcNumber = createDto.TcNumber,
            TaxNumber = createDto.TaxNumber,
            Phone = createDto.Phone,
            Email = createDto.Email,
            CompanyName = createDto.CompanyName,
            EmergencyContact = createDto.EmergencyContact,
            Photo = createDto.Photo,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Tenants.AddAsync(tenant);
        await _unitOfWork.CompleteAsync();

        // Get the property title if property is assigned
        string propertyTitle = string.Empty;
        if (tenant.PropertyId.HasValue)
        {
            var property = await _unitOfWork.Properties.GetByIdAsync(tenant.PropertyId.Value);
            propertyTitle = property?.Title ?? string.Empty;
        }

        // Return the created tenant DTO directly
        return new TenantDto
        {
            Id = tenant.Id,
            UserId = tenant.UserId,
            PropertyId = tenant.PropertyId,
            PropertyTitle = propertyTitle,
            FirstName = tenant.FirstName,
            LastName = tenant.LastName,
            TcNumber = tenant.TcNumber,
            TaxNumber = tenant.TaxNumber,
            Phone = tenant.Phone,
            Email = tenant.Email,
            CompanyName = tenant.CompanyName,
            EmergencyContact = tenant.EmergencyContact,
            Photo = tenant.Photo,
            CreatedAt = tenant.CreatedAt,
            UpdatedAt = tenant.UpdatedAt
        };
    }

    public async Task<TenantDto?> UpdateAsync(int id, UpdateTenantDto updateDto)
    {
        var tenant = await _unitOfWork.Tenants.GetByIdAsync(id);
        if (tenant == null || tenant.IsDeleted)
            return null;

        // Check if email is already in use by another tenant
        var emailExists = await _unitOfWork.Tenants.AnyAsync(t => 
            t.Email.ToLower() == updateDto.Email.ToLower() && 
            t.Id != id && 
            !t.IsDeleted);
        if (emailExists)
            throw new ArgumentException("Bu email adresi zaten başka bir kiracı tarafından kullanılıyor.");

        // Verify property exists if provided
        if (updateDto.PropertyId.HasValue)
        {
            var propertyExists = await _unitOfWork.Properties.AnyAsync(p => p.Id == updateDto.PropertyId.Value && !p.IsDeleted);
            if (!propertyExists)
                throw new ArgumentException("Belirtilen mülk bulunamadı.");
        }

        tenant.PropertyId = updateDto.PropertyId;
        tenant.FirstName = updateDto.FirstName;
        tenant.LastName = updateDto.LastName;
        tenant.TcNumber = updateDto.TcNumber;
        tenant.TaxNumber = updateDto.TaxNumber;
        tenant.Phone = updateDto.Phone;
        tenant.Email = updateDto.Email;
        tenant.CompanyName = updateDto.CompanyName;
        tenant.EmergencyContact = updateDto.EmergencyContact;
        tenant.Photo = updateDto.Photo;
        tenant.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Tenants.Update(tenant);
        await _unitOfWork.CompleteAsync();

        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var tenant = await _unitOfWork.Tenants.GetByIdAsync(id);
        if (tenant == null || tenant.IsDeleted)
        {
            Console.WriteLine($"DEBUG: Tenant {id} not found or already deleted");
            return false;
        }

        Console.WriteLine($"DEBUG: Deleting tenant {id} - Name: {tenant.FirstName} {tenant.LastName}");
        
        tenant.IsDeleted = true;
        tenant.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Tenants.Update(tenant);
        var saveResult = await _unitOfWork.CompleteAsync();
        
        Console.WriteLine($"DEBUG: Save result for tenant {id}: {saveResult} changes saved");

        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _unitOfWork.Tenants.AnyAsync(t => t.Id == id && !t.IsDeleted);
    }

    public async Task<bool> AssignToPropertyAsync(int tenantId, int propertyId)
    {
        var tenant = await _unitOfWork.Tenants.GetByIdAsync(tenantId);
        if (tenant == null || tenant.IsDeleted)
            return false;

        var propertyExists = await _unitOfWork.Properties.AnyAsync(p => p.Id == propertyId && !p.IsDeleted);
        if (!propertyExists)
            return false;

        tenant.PropertyId = propertyId;
        tenant.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Tenants.Update(tenant);
        await _unitOfWork.CompleteAsync();

        return true;
    }

    public async Task<bool> UnassignFromPropertyAsync(int tenantId)
    {
        var tenant = await _unitOfWork.Tenants.GetByIdAsync(tenantId);
        if (tenant == null || tenant.IsDeleted)
            return false;

        tenant.PropertyId = null;
        tenant.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Tenants.Update(tenant);
        await _unitOfWork.CompleteAsync();

        return true;
    }
}