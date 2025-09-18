using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Contract;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Enums;
using KiraTakip.Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace KiraTakip.Infrastructure.Services;

public class ContractService : IContractService
{
    private readonly IUnitOfWork _unitOfWork;

    public ContractService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<ContractDto?> GetByIdAsync(int id)
    {
        var contract = await _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);

        if (contract == null)
            return null;

        return new ContractDto
        {
            Id = contract.Id,
            PropertyId = contract.PropertyId,
            PropertyTitle = contract.Property.Title,
            PropertyAddress = contract.Property.Address,
            TenantId = contract.TenantId,
            TenantName = $"{contract.Tenant.FirstName} {contract.Tenant.LastName}",
            TenantEmail = contract.Tenant.Email,
            StartDate = contract.StartDate,
            EndDate = contract.EndDate,
            MonthlyRent = contract.MonthlyRent,
            Deposit = contract.Deposit,
            AnnualIncreaseRate = contract.AnnualIncreaseRate,
            PaymentDay = contract.PaymentDay,
            ContractFile = contract.ContractFile,
            Status = contract.Status,
            CreatedAt = contract.CreatedAt,
            UpdatedAt = contract.UpdatedAt
        };
    }

    public async Task<PagedResultDto<ContractSummaryDto>> GetAllAsync(PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => !c.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(c => 
                c.Property.Title.ToLower().Contains(searchTerm) ||
                c.Property.Address.ToLower().Contains(searchTerm) ||
                c.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                c.Tenant.LastName.ToLower().Contains(searchTerm) ||
                c.Tenant.Email.ToLower().Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "property" => parameters.SortDescending ? query.OrderByDescending(c => c.Property.Title) : query.OrderBy(c => c.Property.Title),
            "tenant" => parameters.SortDescending ? query.OrderByDescending(c => c.Tenant.FirstName) : query.OrderBy(c => c.Tenant.FirstName),
            "startdate" => parameters.SortDescending ? query.OrderByDescending(c => c.StartDate) : query.OrderBy(c => c.StartDate),
            "enddate" => parameters.SortDescending ? query.OrderByDescending(c => c.EndDate) : query.OrderBy(c => c.EndDate),
            "rent" => parameters.SortDescending ? query.OrderByDescending(c => c.MonthlyRent) : query.OrderBy(c => c.MonthlyRent),
            "status" => parameters.SortDescending ? query.OrderByDescending(c => c.Status) : query.OrderBy(c => c.Status),
            "createdate" => parameters.SortDescending ? query.OrderByDescending(c => c.CreatedAt) : query.OrderBy(c => c.CreatedAt),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var contracts = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return new PagedResultDto<ContractSummaryDto>
        {
            Items = contracts,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<PagedResultDto<ContractSummaryDto>> GetByPropertyAsync(int propertyId, PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => c.PropertyId == propertyId && !c.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(c => 
                c.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                c.Tenant.LastName.ToLower().Contains(searchTerm) ||
                c.Tenant.Email.ToLower().Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "tenant" => parameters.SortDescending ? query.OrderByDescending(c => c.Tenant.FirstName) : query.OrderBy(c => c.Tenant.FirstName),
            "startdate" => parameters.SortDescending ? query.OrderByDescending(c => c.StartDate) : query.OrderBy(c => c.StartDate),
            "enddate" => parameters.SortDescending ? query.OrderByDescending(c => c.EndDate) : query.OrderBy(c => c.EndDate),
            "rent" => parameters.SortDescending ? query.OrderByDescending(c => c.MonthlyRent) : query.OrderBy(c => c.MonthlyRent),
            "status" => parameters.SortDescending ? query.OrderByDescending(c => c.Status) : query.OrderBy(c => c.Status),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var contracts = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return new PagedResultDto<ContractSummaryDto>
        {
            Items = contracts,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<PagedResultDto<ContractSummaryDto>> GetByTenantAsync(int tenantId, PaginationParametersDto parameters)
    {
        var query = _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => c.TenantId == tenantId && !c.IsDeleted);

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
        {
            var searchTerm = parameters.SearchTerm.ToLower();
            query = query.Where(c => 
                c.Property.Title.ToLower().Contains(searchTerm) ||
                c.Property.Address.ToLower().Contains(searchTerm));
        }

        // Apply sorting
        query = parameters.SortBy?.ToLower() switch
        {
            "property" => parameters.SortDescending ? query.OrderByDescending(c => c.Property.Title) : query.OrderBy(c => c.Property.Title),
            "startdate" => parameters.SortDescending ? query.OrderByDescending(c => c.StartDate) : query.OrderBy(c => c.StartDate),
            "enddate" => parameters.SortDescending ? query.OrderByDescending(c => c.EndDate) : query.OrderBy(c => c.EndDate),
            "rent" => parameters.SortDescending ? query.OrderByDescending(c => c.MonthlyRent) : query.OrderBy(c => c.MonthlyRent),
            "status" => parameters.SortDescending ? query.OrderByDescending(c => c.Status) : query.OrderBy(c => c.Status),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        
        var contracts = await query
            .Skip((parameters.Page - 1) * parameters.PageSize)
            .Take(parameters.PageSize)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return new PagedResultDto<ContractSummaryDto>
        {
            Items = contracts,
            TotalCount = totalCount,
            Page = parameters.Page,
            PageSize = parameters.PageSize
        };
    }

    public async Task<IEnumerable<ContractSummaryDto>> GetByStatusAsync(ContractStatus status)
    {
        var contracts = await _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => c.Status == status && !c.IsDeleted)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return contracts;
    }

    public async Task<IEnumerable<ContractSummaryDto>> GetExpiringContractsAsync(int daysAhead = 30)
    {
        var cutoffDate = DateTime.UtcNow.AddDays(daysAhead);
        
        var contracts = await _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => c.Status == ContractStatus.Active && 
                       c.EndDate <= cutoffDate && 
                       c.EndDate > DateTime.UtcNow && 
                       !c.IsDeleted)
            .OrderBy(c => c.EndDate)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return contracts;
    }

    public async Task<IEnumerable<ContractSummaryDto>> GetExpiredContractsAsync()
    {
        var contracts = await _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .Where(c => c.EndDate < DateTime.UtcNow && 
                       c.Status == ContractStatus.Active && 
                       !c.IsDeleted)
            .OrderBy(c => c.EndDate)
            .Select(c => new ContractSummaryDto
            {
                Id = c.Id,
                PropertyId = c.PropertyId,
                PropertyTitle = c.Property.Title,
                PropertyAddress = c.Property.Address,
                TenantId = c.TenantId,
                TenantName = $"{c.Tenant.FirstName} {c.Tenant.LastName}",
                TenantEmail = c.Tenant.Email,
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                MonthlyRent = c.MonthlyRent,
                Status = c.Status
            })
            .ToListAsync();

        return contracts;
    }

    public async Task<ContractDto?> GetActiveContractByPropertyAsync(int propertyId)
    {
        var contract = await _unitOfWork.Contracts.GetQueryable()
            .Include(c => c.Property)
            .Include(c => c.Tenant)
            .FirstOrDefaultAsync(c => c.PropertyId == propertyId && 
                               c.Status == ContractStatus.Active && 
                               !c.IsDeleted);

        if (contract == null)
            return null;

        return new ContractDto
        {
            Id = contract.Id,
            PropertyId = contract.PropertyId,
            PropertyTitle = contract.Property.Title,
            PropertyAddress = contract.Property.Address,
            TenantId = contract.TenantId,
            TenantName = $"{contract.Tenant.FirstName} {contract.Tenant.LastName}",
            TenantEmail = contract.Tenant.Email,
            StartDate = contract.StartDate,
            EndDate = contract.EndDate,
            MonthlyRent = contract.MonthlyRent,
            Deposit = contract.Deposit,
            AnnualIncreaseRate = contract.AnnualIncreaseRate,
            PaymentDay = contract.PaymentDay,
            ContractFile = contract.ContractFile,
            Status = contract.Status,
            CreatedAt = contract.CreatedAt,
            UpdatedAt = contract.UpdatedAt
        };
    }

    public async Task<ContractDto> CreateAsync(CreateContractDto createDto)
    {
        // Verify that property and tenant exist
        var propertyExists = await _unitOfWork.Properties.AnyAsync(p => p.Id == createDto.PropertyId && !p.IsDeleted);
        if (!propertyExists)
            throw new ArgumentException("Belirtilen mülk bulunamadı.");

        var tenantExists = await _unitOfWork.Tenants.AnyAsync(t => t.Id == createDto.TenantId && !t.IsDeleted);
        if (!tenantExists)
            throw new ArgumentException("Belirtilen kiracı bulunamadı.");

        // Check if there's already an active contract for this property
        var existingActiveContract = await _unitOfWork.Contracts.AnyAsync(c => 
            c.PropertyId == createDto.PropertyId && 
            c.Status == ContractStatus.Active && 
            !c.IsDeleted);

        if (existingActiveContract)
            throw new ArgumentException("Bu mülk için zaten aktif bir sözleşme bulunmaktadır.");

        // Validate dates
        if (createDto.EndDate <= createDto.StartDate)
            throw new ArgumentException("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.");

        var contract = new Contract
        {
            PropertyId = createDto.PropertyId,
            TenantId = createDto.TenantId,
            StartDate = createDto.StartDate,
            EndDate = createDto.EndDate,
            MonthlyRent = createDto.MonthlyRent,
            Deposit = createDto.Deposit,
            AnnualIncreaseRate = createDto.AnnualIncreaseRate,
            PaymentDay = createDto.PaymentDay,
            ContractFile = createDto.ContractFile,
            Status = createDto.Status,
            CreatedAt = DateTime.UtcNow
        };

        await _unitOfWork.Contracts.AddAsync(contract);
        await _unitOfWork.CompleteAsync();

        // Update tenant's property assignment and property status if contract is active
        if (createDto.Status == ContractStatus.Active)
        {
            var tenant = await _unitOfWork.Tenants.GetByIdAsync(createDto.TenantId);
            if (tenant != null)
            {
                tenant.PropertyId = createDto.PropertyId;
                tenant.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Tenants.Update(tenant);
            }

            // Update property status to Rented when contract becomes active
            var property = await _unitOfWork.Properties.GetByIdAsync(createDto.PropertyId);
            if (property != null)
            {
                property.Status = Core.Enums.PropertyStatus.Rented;
                property.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Properties.Update(property);
            }
            
            await _unitOfWork.CompleteAsync();
        }

        // Generate payment schedule for the contract duration
        await GeneratePaymentScheduleAsync(contract);

        return await GetByIdAsync(contract.Id) ?? throw new InvalidOperationException("Sözleşme oluşturulamadı.");
    }

    public async Task<ContractDto?> UpdateAsync(int id, UpdateContractDto updateDto)
    {
        var contract = await _unitOfWork.Contracts.GetByIdAsync(id);
        if (contract == null || contract.IsDeleted)
            return null;

        // Validate dates
        if (updateDto.EndDate <= updateDto.StartDate)
            throw new ArgumentException("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.");

        var oldStatus = contract.Status;
        
        contract.StartDate = updateDto.StartDate;
        contract.EndDate = updateDto.EndDate;
        contract.MonthlyRent = updateDto.MonthlyRent;
        contract.Deposit = updateDto.Deposit;
        contract.AnnualIncreaseRate = updateDto.AnnualIncreaseRate;
        contract.PaymentDay = updateDto.PaymentDay;
        contract.ContractFile = updateDto.ContractFile;
        contract.Status = updateDto.Status;
        contract.UpdatedAt = DateTime.UtcNow;

        _unitOfWork.Contracts.Update(contract);

        // Handle status changes
        if (oldStatus != updateDto.Status)
        {
            var tenant = await _unitOfWork.Tenants.GetByIdAsync(contract.TenantId);
            var property = await _unitOfWork.Properties.GetByIdAsync(contract.PropertyId);
            
            if (tenant != null)
            {
                if (updateDto.Status == ContractStatus.Active && oldStatus != ContractStatus.Active)
                {
                    // Assign tenant to property
                    tenant.PropertyId = contract.PropertyId;
                    
                    // Update property status to Rented
                    if (property != null)
                    {
                        property.Status = Core.Enums.PropertyStatus.Rented;
                        property.UpdatedAt = DateTime.UtcNow;
                        _unitOfWork.Properties.Update(property);
                    }
                }
                else if (updateDto.Status != ContractStatus.Active && oldStatus == ContractStatus.Active)
                {
                    // Unassign tenant from property
                    tenant.PropertyId = null;
                    
                    // Update property status to Available
                    if (property != null)
                    {
                        property.Status = Core.Enums.PropertyStatus.Available;
                        property.UpdatedAt = DateTime.UtcNow;
                        _unitOfWork.Properties.Update(property);
                    }
                }
                
                tenant.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Tenants.Update(tenant);
            }
        }

        await _unitOfWork.CompleteAsync();

        // If contract dates or rent changed, regenerate payment schedule
        if (oldStatus != updateDto.Status || 
            contract.StartDate != updateDto.StartDate || 
            contract.EndDate != updateDto.EndDate || 
            contract.MonthlyRent != updateDto.MonthlyRent ||
            contract.PaymentDay != updateDto.PaymentDay)
        {
            await RegeneratePaymentScheduleAsync(contract);
        }

        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var contract = await _unitOfWork.Contracts.GetByIdAsync(id);
        if (contract == null || contract.IsDeleted)
            return false;

        contract.IsDeleted = true;
        contract.UpdatedAt = DateTime.UtcNow;

        // If the contract was active, unassign tenant from property and update property status
        if (contract.Status == ContractStatus.Active)
        {
            var tenant = await _unitOfWork.Tenants.GetByIdAsync(contract.TenantId);
            if (tenant != null)
            {
                tenant.PropertyId = null;
                tenant.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Tenants.Update(tenant);
            }
            
            // Update property status to Available when active contract is deleted
            var property = await _unitOfWork.Properties.GetByIdAsync(contract.PropertyId);
            if (property != null)
            {
                property.Status = Core.Enums.PropertyStatus.Available;
                property.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Properties.Update(property);
            }
        }
        // Remove Payments
        try
        {
            await RemoveAllPaymentsByContractDeletion(contract.Id);
        }
        catch (Exception)
        {
            throw new ArgumentException("Ödemeler kaldırılırken bir hata oluştu!");
        }

        _unitOfWork.Contracts.Update(contract);
        await _unitOfWork.CompleteAsync();

        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _unitOfWork.Contracts.AnyAsync(c => c.Id == id && !c.IsDeleted);
    }

    /// <summary>
    /// Automatically expire contracts that have passed their end date
    /// This method should be called by a background service or scheduled job
    /// </summary>
    public async Task<int> ProcessExpiredContractsAsync()
    {
        var expiredContracts = await _unitOfWork.Contracts.GetQueryable()
            .Where(c => c.Status == ContractStatus.Active && 
                       c.EndDate < DateTime.UtcNow && 
                       !c.IsDeleted)
            .ToListAsync();

        int processedCount = 0;

        foreach (var contract in expiredContracts)
        {
            // Update contract status to Expired
            contract.Status = ContractStatus.Expired;
            contract.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Contracts.Update(contract);

            // Unassign tenant from property
            var tenant = await _unitOfWork.Tenants.GetByIdAsync(contract.TenantId);
            if (tenant != null)
            {
                tenant.PropertyId = null;
                tenant.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Tenants.Update(tenant);
            }

            // Update property status to Available
            var property = await _unitOfWork.Properties.GetByIdAsync(contract.PropertyId);
            if (property != null)
            {
                property.Status = Core.Enums.PropertyStatus.Available;
                property.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Properties.Update(property);
            }

            processedCount++;
        }

        if (processedCount > 0)
        {
            await _unitOfWork.CompleteAsync();
        }

        return processedCount;
    }

    public async Task<bool> RenewContractAsync(int contractId, DateTime newEndDate, decimal? newMonthlyRent = null)
    {
        var contract = await _unitOfWork.Contracts.GetByIdAsync(contractId);
        if (contract == null || contract.IsDeleted)
            return false;

        if (newEndDate <= contract.EndDate)
            throw new ArgumentException("Yeni bitiş tarihi mevcut bitiş tarihinden sonra olmalıdır.");

        contract.EndDate = newEndDate;
        if (newMonthlyRent.HasValue)
        {
            contract.MonthlyRent = newMonthlyRent.Value;
        }
        contract.Status = ContractStatus.Active;
        contract.UpdatedAt = DateTime.UtcNow;

        // Update property status to Rented when contract is renewed (becomes active)
        var property = await _unitOfWork.Properties.GetByIdAsync(contract.PropertyId);
        if (property != null)
        {
            property.Status = Core.Enums.PropertyStatus.Rented;
            property.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Properties.Update(property);
        }

        _unitOfWork.Contracts.Update(contract);
        await _unitOfWork.CompleteAsync();

        // Regenerate payment schedule for the extended contract period
        await RegeneratePaymentScheduleAsync(contract);

        return true;
    }

    public async Task<bool> TerminateContractAsync(int contractId, DateTime terminationDate)
    {
        var contract = await _unitOfWork.Contracts.GetByIdAsync(contractId);
        if (contract == null || contract.IsDeleted)
            return false;

        if (terminationDate < contract.StartDate)
            throw new ArgumentException("Fesih tarihi sözleşme başlangıç tarihinden önce olamaz.");

        contract.EndDate = terminationDate;
        contract.Status = ContractStatus.Terminated;
        contract.UpdatedAt = DateTime.UtcNow;

        // Unassign tenant from property and update property status
        var tenant = await _unitOfWork.Tenants.GetByIdAsync(contract.TenantId);
        if (tenant != null)
        {
            tenant.PropertyId = null;
            tenant.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Tenants.Update(tenant);
        }
        
        // Update property status to Available when contract is terminated
        var property = await _unitOfWork.Properties.GetByIdAsync(contract.PropertyId);
        if (property != null)
        {
            property.Status = Core.Enums.PropertyStatus.Available;
            property.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Properties.Update(property);
        }

        _unitOfWork.Contracts.Update(contract);
        await _unitOfWork.CompleteAsync();

        return true;
    }

    private async Task<bool> RemoveAllPaymentsByContractDeletion(int contractId)
    {
        var contract = await _unitOfWork.Contracts.GetByIdAsync(contractId);

        if (!contract.IsDeleted)
        {
            return false;
        }

        var paymentsByContracts = await _unitOfWork.Payments.GetQueryable()
            .Where(p => p.ContractId == contractId && !p.IsDeleted)
            .ToListAsync();

        if (paymentsByContracts.Any())
        {
            foreach (var payment in paymentsByContracts)
            {
                payment.IsDeleted = true;
                payment.UpdatedAt = DateTime.UtcNow;
                _unitOfWork.Payments.Update(payment); // Update each payment individually
            }
            await _unitOfWork.CompleteAsync();
        }

        return true;
    }

    /// <summary>
    /// Generate payment schedule for the entire contract duration
    /// </summary>
    private async Task GeneratePaymentScheduleAsync(Contract contract)
    {
        var payments = new List<Payment>();

        // Create deposit payment (due on contract start date)
        if (contract.Deposit > 0)
        {
            var depositPayment = new Payment
            {
                TenantId = contract.TenantId,
                ContractId = contract.Id,
                Amount = contract.Deposit,
                PaymentMethod = PaymentMethod.Other, // Will be set when payment is actually made
                Status = PaymentStatus.Pending,
                DueDate = contract.StartDate,
                PaymentDate = contract.StartDate,
                Notes = "Depozito ödemesi",
                CreatedAt = DateTime.UtcNow
            };
            payments.Add(depositPayment);
        }

        // Generate monthly rent payments
        var currentDate = new DateTime(contract.StartDate.Year, contract.StartDate.Month, contract.PaymentDay);
        
        // If the payment day is before the start date in the same month, start from next month
        if (currentDate < contract.StartDate)
        {
            currentDate = currentDate.AddMonths(1);
        }

        // Generate monthly payments until contract end date
        while (currentDate <= contract.EndDate)
        {
            // Calculate rent amount with annual increase if applicable
            var monthsFromStart = ((currentDate.Year - contract.StartDate.Year) * 12) + currentDate.Month - contract.StartDate.Month;
            var yearsFromStart = monthsFromStart / 12.0;
            var adjustedRent = contract.MonthlyRent * (decimal)Math.Pow(1 + (double)(contract.AnnualIncreaseRate / 100), yearsFromStart);

            var payment = new Payment
            {
                TenantId = contract.TenantId,
                ContractId = contract.Id,
                Amount = Math.Round(adjustedRent, 2),
                PaymentMethod = PaymentMethod.Other, // Will be set when payment is actually made
                Status = PaymentStatus.Pending,
                DueDate = currentDate,
                PaymentDate = currentDate, // Will be updated when actually paid
                Notes = $"Aylık kira ödemesi - {currentDate:MMMM yyyy}",
                CreatedAt = DateTime.UtcNow
            };

            payments.Add(payment);
            currentDate = currentDate.AddMonths(1);
        }

        // Add all payments to the database
        foreach (var payment in payments)
        {
            await _unitOfWork.Payments.AddAsync(payment);
        }
        
        await _unitOfWork.CompleteAsync();
    }

    /// <summary>
    /// Regenerate payment schedule when contract terms change
    /// </summary>
    private async Task RegeneratePaymentScheduleAsync(Contract contract)
    {
        // Remove existing pending payments for this contract
        var existingPendingPayments = await _unitOfWork.Payments.GetQueryable()
            .Where(p => p.ContractId == contract.Id && 
                       p.Status == PaymentStatus.Pending && 
                       !p.IsDeleted)
            .ToListAsync();

        foreach (var payment in existingPendingPayments)
        {
            payment.IsDeleted = true;
            payment.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Payments.Update(payment);
        }

        await _unitOfWork.CompleteAsync();

        // Generate new payment schedule
        await GeneratePaymentScheduleAsync(contract);
    }
}