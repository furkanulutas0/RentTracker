using KiraTakip.Core.Enums;

namespace KiraTakip.Core.Entities;

public class Property : BaseEntity
{
    public int OwnerId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public PropertyType PropertyType { get; set; }
    public decimal AreaSqm { get; set; }
    public int Floor { get; set; }
    public PropertyStatus Status { get; set; }
    public string? Photos { get; set; } // JSON array
    public string? Description { get; set; }
    
    // Navigation properties
    public PropertyOwner Owner { get; set; } = null!;
    public ICollection<Tenant> Tenants { get; set; } = new List<Tenant>();
    public ICollection<Contract> Contracts { get; set; } = new List<Contract>();
}