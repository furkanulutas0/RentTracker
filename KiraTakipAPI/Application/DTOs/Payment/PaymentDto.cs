using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Payment
{
    public class PaymentDto
    {
        public int Id { get; set; }
        public int TenantId { get; set; }
        public int ContractId { get; set; }
        public decimal Amount { get; set; }
        public DateTime PaymentDate { get; set; }
        public PaymentMethod PaymentMethod { get; set; }
        public PaymentStatus Status { get; set; }
        public string? Description { get; set; }
        public string? TransactionId { get; set; }
        public DateTime DueDate { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        // Navigation properties
        public string TenantName { get; set; } = string.Empty;
        public string TenantEmail { get; set; } = string.Empty;
        public string ContractTitle { get; set; } = string.Empty;
        public string PropertyTitle { get; set; } = string.Empty;
    }
}