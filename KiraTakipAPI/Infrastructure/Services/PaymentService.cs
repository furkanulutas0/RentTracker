using AutoMapper;
using Microsoft.EntityFrameworkCore;
using KiraTakip.Application.Interfaces;
using KiraTakip.Application.DTOs.Payment;
using KiraTakip.Application.DTOs.Common;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Interfaces;
using KiraTakip.Core.Enums;
using Microsoft.EntityFrameworkCore.InMemory.Query.Internal;

namespace KiraTakip.Infrastructure.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public PaymentService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<PaymentDto?> GetByIdAsync(int id)
        {
            var payment = await _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);

            if (payment == null)
                return null;

            return new PaymentDto
            {
                Id = payment.Id,
                TenantId = payment.TenantId,
                ContractId = payment.ContractId,
                Amount = payment.Amount,
                PaymentDate = payment.PaymentDate,
                PaymentMethod = payment.PaymentMethod,
                Status = payment.Status,
                Description = payment.Notes,
                TransactionId = payment.ReferenceNumber,
                DueDate = payment.DueDate,
                CreatedAt = payment.CreatedAt,
                UpdatedAt = payment.UpdatedAt,
                TenantName = $"{payment.Tenant.FirstName} {payment.Tenant.LastName}",
                TenantEmail = payment.Tenant.Email,
                ContractTitle = $"Contract for {payment.Contract.Property.Title}",
                PropertyTitle = payment.Contract.Property.Title
            };
        }

        public async Task<PagedResultDto<PaymentSummaryDto>> GetAllAsync(PaginationParametersDto parameters)
        {
            var query = _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted);

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(p =>
                    p.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                    p.Tenant.LastName.ToLower().Contains(searchTerm) ||
                    p.Tenant.Email.ToLower().Contains(searchTerm) ||
                    p.Contract.Property.Title.ToLower().Contains(searchTerm) ||
                    (p.Notes != null && p.Notes.ToLower().Contains(searchTerm)) ||
                    (p.ReferenceNumber != null && p.ReferenceNumber.ToLower().Contains(searchTerm)));
            }

            // Apply sorting
            query = parameters.SortBy?.ToLower() switch
            {
                "tenant" => parameters.SortDescending ? query.OrderByDescending(p => p.Tenant.FirstName) : query.OrderBy(p => p.Tenant.FirstName),
                "amount" => parameters.SortDescending ? query.OrderByDescending(p => p.Amount) : query.OrderBy(p => p.Amount),
                "paymentdate" => parameters.SortDescending ? query.OrderByDescending(p => p.PaymentDate) : query.OrderBy(p => p.PaymentDate),
                "duedate" => parameters.SortDescending ? query.OrderByDescending(p => p.DueDate) : query.OrderBy(p => p.DueDate),
                "status" => parameters.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
                "property" => parameters.SortDescending ? query.OrderByDescending(p => p.Contract.Property.Title) : query.OrderBy(p => p.Contract.Property.Title),
                _ => parameters.SortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((parameters.Page - 1) * parameters.PageSize)
                .Take(parameters.PageSize)
                .ToListAsync();

            var paymentDtos = items.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            }).ToList();

            return new PagedResultDto<PaymentSummaryDto>
            {
                Items = paymentDtos,
                TotalCount = totalCount,
                Page = parameters.Page,
                PageSize = parameters.PageSize
            };
        }

        public async Task<PagedResultDto<PaymentSummaryDto>> GetByTenantAsync(int tenantId, PaginationParametersDto parameters)
        {
            var query = _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted && p.TenantId == tenantId);

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(p =>
                    p.Contract.Property.Title.ToLower().Contains(searchTerm) ||
                    (p.Notes != null && p.Notes.ToLower().Contains(searchTerm)) ||
                    (p.ReferenceNumber != null && p.ReferenceNumber.ToLower().Contains(searchTerm)));
            }

            // Apply sorting
            query = parameters.SortBy?.ToLower() switch
            {
                "amount" => parameters.SortDescending ? query.OrderByDescending(p => p.Amount) : query.OrderBy(p => p.Amount),
                "paymentdate" => parameters.SortDescending ? query.OrderByDescending(p => p.PaymentDate) : query.OrderBy(p => p.PaymentDate),
                "duedate" => parameters.SortDescending ? query.OrderByDescending(p => p.DueDate) : query.OrderBy(p => p.DueDate),
                "status" => parameters.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
                "property" => parameters.SortDescending ? query.OrderByDescending(p => p.Contract.Property.Title) : query.OrderBy(p => p.Contract.Property.Title),
                _ => parameters.SortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((parameters.Page - 1) * parameters.PageSize)
                .Take(parameters.PageSize)
                .ToListAsync();

            var paymentDtos = items.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            }).ToList();

            return new PagedResultDto<PaymentSummaryDto>
            {
                Items = paymentDtos,
                TotalCount = totalCount,
                Page = parameters.Page,
                PageSize = parameters.PageSize
            };
        }

        public async Task<PagedResultDto<PaymentSummaryDto>> GetByContractAsync(int contractId, PaginationParametersDto parameters)
        {
            var query = _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted && p.ContractId == contractId);

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(p =>
                    p.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                    p.Tenant.LastName.ToLower().Contains(searchTerm) ||
                    (p.Notes != null && p.Notes.ToLower().Contains(searchTerm)) ||
                    (p.ReferenceNumber != null && p.ReferenceNumber.ToLower().Contains(searchTerm)));
            }

            // Apply sorting
            query = parameters.SortBy?.ToLower() switch
            {
                "tenant" => parameters.SortDescending ? query.OrderByDescending(p => p.Tenant.FirstName) : query.OrderBy(p => p.Tenant.FirstName),
                "amount" => parameters.SortDescending ? query.OrderByDescending(p => p.Amount) : query.OrderBy(p => p.Amount),
                "paymentdate" => parameters.SortDescending ? query.OrderByDescending(p => p.PaymentDate) : query.OrderBy(p => p.PaymentDate),
                "duedate" => parameters.SortDescending ? query.OrderByDescending(p => p.DueDate) : query.OrderBy(p => p.DueDate),
                "status" => parameters.SortDescending ? query.OrderByDescending(p => p.Status) : query.OrderBy(p => p.Status),
                _ => parameters.SortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((parameters.Page - 1) * parameters.PageSize)
                .Take(parameters.PageSize)
                .ToListAsync();

            var paymentDtos = items.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            }).ToList();

            return new PagedResultDto<PaymentSummaryDto>
            {
                Items = paymentDtos,
                TotalCount = totalCount,
                Page = parameters.Page,
                PageSize = parameters.PageSize
            };
        }

        public async Task<PagedResultDto<PaymentSummaryDto>> GetByStatusAsync(PaymentStatus status, PaginationParametersDto parameters)
        {
            var query = _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted && p.Status == status);

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(p =>
                    p.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                    p.Tenant.LastName.ToLower().Contains(searchTerm) ||
                    p.Tenant.Email.ToLower().Contains(searchTerm) ||
                    p.Contract.Property.Title.ToLower().Contains(searchTerm) ||
                    (p.Notes != null && p.Notes.ToLower().Contains(searchTerm)) ||
                    (p.ReferenceNumber != null && p.ReferenceNumber.ToLower().Contains(searchTerm)));
            }

            // Apply sorting
            query = parameters.SortBy?.ToLower() switch
            {
                "tenant" => parameters.SortDescending ? query.OrderByDescending(p => p.Tenant.FirstName) : query.OrderBy(p => p.Tenant.FirstName),
                "amount" => parameters.SortDescending ? query.OrderByDescending(p => p.Amount) : query.OrderBy(p => p.Amount),
                "paymentdate" => parameters.SortDescending ? query.OrderByDescending(p => p.PaymentDate) : query.OrderBy(p => p.PaymentDate),
                "duedate" => parameters.SortDescending ? query.OrderByDescending(p => p.DueDate) : query.OrderBy(p => p.DueDate),
                "property" => parameters.SortDescending ? query.OrderByDescending(p => p.Contract.Property.Title) : query.OrderBy(p => p.Contract.Property.Title),
                _ => parameters.SortDescending ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt)
            };

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((parameters.Page - 1) * parameters.PageSize)
                .Take(parameters.PageSize)
                .ToListAsync();

            var paymentDtos = items.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            }).ToList();

            return new PagedResultDto<PaymentSummaryDto>
            {
                Items = paymentDtos,
                TotalCount = totalCount,
                Page = parameters.Page,
                PageSize = parameters.PageSize
            };
        }

        public async Task<PagedResultDto<PaymentSummaryDto>> GetOverduePaymentsAsync(PaginationParametersDto parameters)
        {
            var currentDate = DateTime.UtcNow;
            
            var query = _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted && 
                           p.Status == PaymentStatus.Pending && 
                           p.DueDate < currentDate);

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(p =>
                    p.Tenant.FirstName.ToLower().Contains(searchTerm) ||
                    p.Tenant.LastName.ToLower().Contains(searchTerm) ||
                    p.Tenant.Email.ToLower().Contains(searchTerm) ||
                    p.Contract.Property.Title.ToLower().Contains(searchTerm) ||
                    (p.Notes != null && p.Notes.ToLower().Contains(searchTerm)));
            }

            // Sort by due date (most overdue first)
            query = query.OrderBy(p => p.DueDate);

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((parameters.Page - 1) * parameters.PageSize)
                .Take(parameters.PageSize)
                .ToListAsync();

            var paymentDtos = items.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            }).ToList();

            return new PagedResultDto<PaymentSummaryDto>
            {
                Items = paymentDtos,
                TotalCount = totalCount,
                Page = parameters.Page,
                PageSize = parameters.PageSize
            };
        }

        public async Task<PaymentDto> CreateAsync(CreatePaymentDto createPaymentDto)
        {
            // Verify tenant exists
            var tenant = await _unitOfWork.Tenants.GetByIdAsync(createPaymentDto.TenantId);
            if (tenant == null || tenant.IsDeleted)
                throw new ArgumentException("Tenant not found.");

            // Verify contract exists and belongs to tenant
            var contract = await _unitOfWork.Contracts.GetByIdAsync(createPaymentDto.ContractId);
            if (contract == null || contract.IsDeleted)
                throw new ArgumentException("Contract not found.");

            if (contract.TenantId != createPaymentDto.TenantId)
                throw new ArgumentException("Contract does not belong to the specified tenant.");

            var payment = new Payment
            {
                TenantId = createPaymentDto.TenantId,
                ContractId = createPaymentDto.ContractId,
                Amount = createPaymentDto.Amount,
                PaymentDate = createPaymentDto.PaymentDate,
                PaymentMethod = createPaymentDto.PaymentMethod,
                Status = createPaymentDto.Status,
                Notes = createPaymentDto.Description,
                ReferenceNumber = createPaymentDto.TransactionId,
                DueDate = createPaymentDto.DueDate.HasValue ? createPaymentDto.DueDate.Value : createPaymentDto.PaymentDate,
                LateFee = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Payments.AddAsync(payment);
            await _unitOfWork.CompleteAsync();

            return await GetByIdAsync(payment.Id) ?? throw new InvalidOperationException("Failed to retrieve created payment");
        }

        public async Task<PaymentDto?> UpdateAsync(int id, UpdatePaymentDto updatePaymentDto)
        {
            var payment = await _unitOfWork.Payments.GetByIdAsync(id);
            if (payment == null || payment.IsDeleted)
                return null;

            if (updatePaymentDto.Amount.HasValue)
                payment.Amount = updatePaymentDto.Amount.Value;

            if (updatePaymentDto.PaymentDate.HasValue)
                payment.PaymentDate = updatePaymentDto.PaymentDate.Value;

            if (updatePaymentDto.PaymentMethod.HasValue)
                payment.PaymentMethod = updatePaymentDto.PaymentMethod.Value;

            if (updatePaymentDto.Status.HasValue)
                payment.Status = updatePaymentDto.Status.Value;

            if (updatePaymentDto.Description != null)
                payment.Notes = updatePaymentDto.Description;

            if (updatePaymentDto.TransactionId != null)
                payment.ReferenceNumber = updatePaymentDto.TransactionId;

            if (updatePaymentDto.DueDate.HasValue)
                payment.DueDate = updatePaymentDto.DueDate.Value;

            payment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Payments.Update(payment);
            await _unitOfWork.CompleteAsync();

            return await GetByIdAsync(payment.Id);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var payment = await _unitOfWork.Payments.GetByIdAsync(id);
            if (payment == null || payment.IsDeleted)
                return false;

            payment.IsDeleted = true;
            payment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Payments.Update(payment);
            await _unitOfWork.CompleteAsync();

            return true;
        }

        public async Task<bool> MarkAsPaidAsync(int id, string? transactionId = null)
        {
            var payment = await _unitOfWork.Payments.GetByIdAsync(id);
            if (payment == null || payment.IsDeleted)
                return false;

            payment.Status = PaymentStatus.Paid;
            payment.PaymentDate = DateTime.UtcNow;
            if (!string.IsNullOrEmpty(transactionId))
                payment.ReferenceNumber = transactionId;
            payment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Payments.Update(payment);
            await _unitOfWork.CompleteAsync();

            return true;
        }

        public async Task<bool> MarkAsFailedAsync(int id, string? reason = null)
        {
            var payment = await _unitOfWork.Payments.GetByIdAsync(id);
            if (payment == null || payment.IsDeleted)
                return false;

            payment.Status = PaymentStatus.Late; // Using Late as closest to Failed
            if (!string.IsNullOrEmpty(reason))
            {
                var existingNotes = payment.Notes ?? "";
                payment.Notes = $"{existingNotes} - Failed: {reason}";
            }
            payment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Payments.Update(payment);
            await _unitOfWork.CompleteAsync();

            return true;
        }

        public async Task<decimal> GetTotalAmountByTenantAsync(int tenantId)
        {
            return await _unitOfWork.Payments.GetQueryable()
                .Where(p => !p.IsDeleted && p.TenantId == tenantId && p.Status == PaymentStatus.Paid)
                .SumAsync(p => p.Amount);
        }

        public async Task<decimal> GetTotalAmountByContractAsync(int contractId)
        {
            return await _unitOfWork.Payments.GetQueryable()
                .Where(p => !p.IsDeleted && p.ContractId == contractId && p.Status == PaymentStatus.Paid)
                .SumAsync(p => p.Amount);
        }

        public async Task<IEnumerable<PaymentSummaryDto>> GetUpcomingPaymentsAsync(int days = 30)
        {
            var futureDate = DateTime.UtcNow.AddDays(days);
            
            var payments = await _unitOfWork.Payments.GetQueryable()
                .Include(p => p.Tenant)
                .Include(p => p.Contract)
                    .ThenInclude(c => c.Property)
                .Where(p => !p.IsDeleted && 
                           p.Status == PaymentStatus.Pending && 
                           p.DueDate >= DateTime.UtcNow && 
                           p.DueDate <= futureDate)
                .OrderBy(p => p.DueDate)
                .ToListAsync();

            return payments.Select(p => new PaymentSummaryDto
            {
                Id = p.Id,
                TenantId = p.TenantId,
                ContractId = p.ContractId,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                Status = p.Status,
                Description = p.Notes,
                DueDate = p.DueDate,
                TenantName = $"{p.Tenant.FirstName} {p.Tenant.LastName}",
                TenantEmail = p.Tenant.Email,
                PropertyTitle = p.Contract.Property.Title
            });
        }


    }
}