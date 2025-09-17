using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Property;

public class PropertySummaryDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public PropertyType PropertyType { get; set; }
    public PropertyStatus Status { get; set; }
    public decimal AreaSqm { get; set; }
    public string OwnerName { get; set; } = string.Empty;
}