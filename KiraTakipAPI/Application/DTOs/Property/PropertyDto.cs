using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Property;

public class PropertyDto
{
    public int Id { get; set; }
    public int OwnerId { get; set; }
    public string OwnerName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public PropertyType PropertyType { get; set; }
    public decimal AreaSqm { get; set; }
    public int Floor { get; set; }
    public PropertyStatus Status { get; set; }
    public string? Photos { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}