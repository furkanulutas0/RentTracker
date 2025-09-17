using KiraTakip.Core.Enums;

namespace KiraTakip.Core.Entities;

public class Payment : BaseEntity
{
    public int ContractId { get; set; }
    public int TenantId { get; set; }
    public decimal Amount { get; set; }
    public DateTime PaymentDate { get; set; }
    public DateTime DueDate { get; set; }
    public PaymentMethod PaymentMethod { get; set; }
    public string? ReferenceNumber { get; set; }
    public PaymentStatus Status { get; set; }
    public decimal LateFee { get; set; }
    public string? Notes { get; set; }
    
    // Navigation properties
    public Contract Contract { get; set; } = null!;
    public Tenant Tenant { get; set; } = null!;
}