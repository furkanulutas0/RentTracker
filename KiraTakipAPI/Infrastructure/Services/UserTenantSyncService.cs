using KiraTakip.Application.DTOs.Auth;
using KiraTakip.Application.DTOs.Tenant;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Enums;
using KiraTakip.Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace KiraTakip.Infrastructure.Services;

public class UserTenantSyncService : IUserTenantSyncService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IAuthService _authService;

    public UserTenantSyncService(
        IUnitOfWork unitOfWork, 
        IAuthService authService)
    {
        _unitOfWork = unitOfWork;
        _authService = authService;
    }

    public async Task SyncTenantWithUserAsync(int userId)
    {
        var user = await _unitOfWork.Users.GetByIdAsync(userId);
        if (user == null || user.IsDeleted) return;

        var tenant = await _unitOfWork.Tenants.GetQueryable()
            .FirstOrDefaultAsync(t => t.UserId == userId && !t.IsDeleted);

        if (tenant != null)
        {
            // Update tenant with user data
            tenant.FirstName = user.FirstName;
            tenant.LastName = user.LastName;
            tenant.Email = user.Email ?? string.Empty;
            tenant.Phone = user.PhoneNumber ?? string.Empty;
            tenant.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Tenants.Update(tenant);
            await _unitOfWork.CompleteAsync();
        }
    }

    public async Task SyncUserWithTenantAsync(int tenantId)
    {
        var tenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Id == tenantId && !t.IsDeleted);

        if (tenant?.User != null && !tenant.User.IsDeleted)
        {
            // Update user with tenant data
            tenant.User.FirstName = tenant.FirstName;
            tenant.User.LastName = tenant.LastName;
            tenant.User.Email = tenant.Email;
            tenant.User.PhoneNumber = tenant.Phone;
            tenant.User.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Users.Update(tenant.User);
            await _unitOfWork.CompleteAsync();
        }
    }

    public async Task<TenantDto> CreateTenantForUserAsync(int userId, CreateTenantDto createDto)
    {
        var user = await _unitOfWork.Users.GetByIdAsync(userId);
        if (user == null || user.IsDeleted)
            throw new ArgumentException("Kullanıcı bulunamadı.");

        // Check if tenant already exists
        var existingTenant = await _unitOfWork.Tenants.GetQueryable()
            .FirstOrDefaultAsync(t => t.UserId == userId && !t.IsDeleted);

        Console.WriteLine($"DEBUG: UserTenantSyncService.CreateTenantForUserAsync - Checking for existing tenant for UserId: {userId}, Found: {existingTenant != null}");
        if (existingTenant != null)
            throw new InvalidOperationException("Bu kullanıcı için zaten bir kiracı kaydı mevcut.");

        // Validate property if provided
        if (createDto.PropertyId.HasValue)
        {
            var propertyExists = await _unitOfWork.Properties.AnyAsync(p => p.Id == createDto.PropertyId.Value && !p.IsDeleted);
            if (!propertyExists)
                throw new ArgumentException("Belirtilen mülk bulunamadı.");
        }

        var tenant = new Tenant
        {
            UserId = userId,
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

        // Sync user data with tenant data
        await SyncUserWithTenantAsync(tenant.Id);

        // Return the created tenant with related data
        var createdTenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .Include(t => t.Property)
            .FirstOrDefaultAsync(t => t.Id == tenant.Id && !t.IsDeleted);

        if (createdTenant == null)
            throw new InvalidOperationException("Kiracı oluşturulamadı.");

        return new TenantDto
        {
            Id = createdTenant.Id,
            UserId = createdTenant.UserId,
            PropertyId = createdTenant.PropertyId,
            PropertyTitle = createdTenant.Property?.Title ?? string.Empty,
            FirstName = createdTenant.FirstName,
            LastName = createdTenant.LastName,
            TcNumber = createdTenant.TcNumber,
            TaxNumber = createdTenant.TaxNumber,
            Phone = createdTenant.Phone,
            Email = createdTenant.Email,
            CompanyName = createdTenant.CompanyName,
            EmergencyContact = createdTenant.EmergencyContact,
            Photo = createdTenant.Photo,
            CreatedAt = createdTenant.CreatedAt,
            UpdatedAt = createdTenant.UpdatedAt
        };
    }

    public async Task<(AuthResponseDto User, TenantDto Tenant)> CreateUserAndTenantAsync(RegisterDto registerDto, CreateTenantDto createTenantDto)
    {
        // Create user first
        var userResponse = await _authService.RegisterAsync(registerDto);
        if (userResponse == null)
            throw new InvalidOperationException("Kullanıcı oluşturulamadı.");

        try
        {
            // Create tenant for the new user
            var tenant = await CreateTenantForUserAsync(userResponse.Id, createTenantDto);
            return (userResponse, tenant);
        }
        catch
        {
            // If tenant creation fails, we might want to clean up the user
            // For now, just re-throw the exception
            throw;
        }
    }

    public async Task SyncAllUsersAndTenantsAsync()
    {
        // Get all users with Tenant role who don't have tenant records
        var usersWithoutTenants = await _unitOfWork.Users.GetQueryable()
            .Where(u => u.Role == UserRole.Tenant && !u.IsDeleted)
            .Where(u => u.Tenant == null)
            .ToListAsync();

        foreach (var user in usersWithoutTenants)
        {
            var createTenantDto = new CreateTenantDto
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Phone = user.PhoneNumber ?? string.Empty,
                Email = user.Email ?? string.Empty,
                PropertyId = null
            };

            await CreateTenantForUserAsync(user.Id, createTenantDto);
        }

        // Sync existing tenant-user pairs
        var allTenants = await _unitOfWork.Tenants.GetQueryable()
            .Where(t => !t.IsDeleted)
            .ToListAsync();

        foreach (var tenant in allTenants)
        {
            await SyncTenantWithUserAsync(tenant.UserId);
        }
    }

    public async Task<TenantDto?> GetOrCreateTenantByUserIdAsync(int userId)
    {
        // Check if tenant already exists
        var existingTenant = await _unitOfWork.Tenants.GetQueryable()
            .Include(t => t.User)
            .Include(t => t.Property)
            .FirstOrDefaultAsync(t => t.UserId == userId && !t.IsDeleted);

        if (existingTenant != null)
        {
            return new TenantDto
            {
                Id = existingTenant.Id,
                UserId = existingTenant.UserId,
                PropertyId = existingTenant.PropertyId,
                PropertyTitle = existingTenant.Property?.Title ?? string.Empty,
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

        var user = await _unitOfWork.Users.GetByIdAsync(userId);
        if (user == null || user.IsDeleted || user.Role != UserRole.Tenant)
            return null;

        // Create minimal tenant record
        var createDto = new CreateTenantDto
        {
            UserId = userId,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Phone = user.PhoneNumber ?? string.Empty,
            Email = user.Email ?? string.Empty,
            PropertyId = null
        };

        return await CreateTenantForUserAsync(userId, createDto);
    }
}
