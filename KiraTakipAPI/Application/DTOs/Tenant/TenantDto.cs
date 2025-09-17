namespace KiraTakip.Application.DTOs.Tenant;

public class TenantDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int? PropertyId { get; set; }
    public string PropertyTitle { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{FirstName} {LastName}";
    public string? TcNumber { get; set; }
    public string? TaxNumber { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public string? EmergencyContact { get; set; }
    public string? Photo { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}