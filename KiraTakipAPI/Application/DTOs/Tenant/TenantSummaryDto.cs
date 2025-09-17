namespace KiraTakip.Application.DTOs.Tenant;

public class TenantSummaryDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{FirstName} {LastName}";
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public int? PropertyId { get; set; }
    public string PropertyTitle { get; set; } = string.Empty;
}