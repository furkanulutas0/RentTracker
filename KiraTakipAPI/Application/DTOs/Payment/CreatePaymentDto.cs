using System.ComponentModel.DataAnnotations;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Payment
{
    public class CreatePaymentDto
    {
        [Required]
        public int TenantId { get; set; }

        [Required]
        public int ContractId { get; set; }

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than 0")]
        public decimal Amount { get; set; }

        [Required]
        public DateTime PaymentDate { get; set; }

        [Required]
        public PaymentMethod PaymentMethod { get; set; }

        public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

        [StringLength(500)]
        public string? Description { get; set; }

        [StringLength(100)]
        public string? TransactionId { get; set; }

        public DateTime? DueDate { get; set; }
    }
}