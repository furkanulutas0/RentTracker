namespace KiraTakip.Core.Entities;

public class Tenant : BaseEntity
{
    public int UserId { get; set; }
    public int? PropertyId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? TcNumber { get; set; }
    public string? TaxNumber { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public string? EmergencyContact { get; set; }
    public string? Photo { get; set; }
    
    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
    public Property? Property { get; set; }
    public ICollection<Contract> Contracts { get; set; } = new List<Contract>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}