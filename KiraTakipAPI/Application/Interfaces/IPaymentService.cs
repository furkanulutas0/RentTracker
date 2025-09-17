using KiraTakip.Application.DTOs.Payment;
using KiraTakip.Application.DTOs.Common;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.Interfaces
{
    public interface IPaymentService
    {
        Task<PaymentDto?> GetByIdAsync(int id);
        Task<PagedResultDto<PaymentSummaryDto>> GetAllAsync(PaginationParametersDto parameters);
        Task<PagedResultDto<PaymentSummaryDto>> GetByTenantAsync(int tenantId, PaginationParametersDto parameters);
        Task<PagedResultDto<PaymentSummaryDto>> GetByContractAsync(int contractId, PaginationParametersDto parameters);
        Task<PagedResultDto<PaymentSummaryDto>> GetByStatusAsync(PaymentStatus status, PaginationParametersDto parameters);
        Task<PagedResultDto<PaymentSummaryDto>> GetOverduePaymentsAsync(PaginationParametersDto parameters);
        Task<PaymentDto> CreateAsync(CreatePaymentDto createPaymentDto);
        Task<PaymentDto?> UpdateAsync(int id, UpdatePaymentDto updatePaymentDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> MarkAsPaidAsync(int id, string? transactionId = null);
        Task<bool> MarkAsFailedAsync(int id, string? reason = null);
        Task<decimal> GetTotalAmountByTenantAsync(int tenantId);
        Task<decimal> GetTotalAmountByContractAsync(int contractId);
        Task<IEnumerable<PaymentSummaryDto>> GetUpcomingPaymentsAsync(int days = 30);
    }
}