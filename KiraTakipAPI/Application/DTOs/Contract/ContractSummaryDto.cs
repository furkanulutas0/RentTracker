using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Contract;

public class ContractSummaryDto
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
    public ContractStatus Status { get; set; }
    
    // Calculated properties
    public bool IsExpired => DateTime.UtcNow > EndDate;
    public bool IsExpiringSoon => DateTime.UtcNow.AddDays(30) > EndDate && !IsExpired;
    public int DaysUntilExpiry => IsExpired ? 0 : (EndDate - DateTime.UtcNow).Days;
    public int RemainingDays => DaysUntilExpiry; // Alias for compatibility
}