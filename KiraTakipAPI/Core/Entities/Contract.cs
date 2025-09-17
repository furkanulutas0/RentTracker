using KiraTakip.Core.Enums;

namespace KiraTakip.Core.Entities;

public class Contract : BaseEntity
{
    public int PropertyId { get; set; }
    public int TenantId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal MonthlyRent { get; set; }
    public decimal Deposit { get; set; }
    public decimal AnnualIncreaseRate { get; set; }
    public int PaymentDay { get; set; } // Day of month (1-31)
    public string? ContractFile { get; set; }
    public ContractStatus Status { get; set; }
    
    // Navigation properties
    public Property Property { get; set; } = null!;
    public Tenant Tenant { get; set; } = null!;
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}