using System.ComponentModel.DataAnnotations;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Payment
{
    public class UpdatePaymentDto
    {
        [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than 0")]
        public decimal? Amount { get; set; }

        public DateTime? PaymentDate { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }

        public PaymentStatus? Status { get; set; }

        [StringLength(500)]
        public string? Description { get; set; }

        [StringLength(100)]
        public string? TransactionId { get; set; }

        public DateTime? DueDate { get; set; }
    }
}