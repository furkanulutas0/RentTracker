using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Contract;

public class ContractDto
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public string PropertyTitle { get; set; } = string.Empty;
    public string PropertyAddress { get; set; } = string.Empty;
    public int TenantId { get; set; }
    public string TenantName { get; set; } = string.Empty;
    public string TenantEmail { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal MonthlyRent { get; set; }
    public decimal Deposit { get; set; }
    public decimal AnnualIncreaseRate { get; set; }
    public int PaymentDay { get; set; }
    public string? ContractFile { get; set; }
    public ContractStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Calculated properties
    public int ContractDurationDays => (EndDate - StartDate).Days;
    public bool IsExpired => DateTime.UtcNow > EndDate;
    public bool IsExpiringSoon => DateTime.UtcNow.AddDays(30) > EndDate;
}