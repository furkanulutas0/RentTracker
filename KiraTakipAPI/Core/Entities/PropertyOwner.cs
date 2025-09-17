namespace KiraTakip.Core.Entities;

public class PropertyOwner : BaseEntity
{
    public int UserId { get; set; }
    public string? CompanyName { get; set; }
    public string? TaxNumber { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    
    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
    public ICollection<Property> Properties { get; set; } = new List<Property>();
}