using KiraTakip.Core.Enums;
using Microsoft.AspNetCore.Identity;

namespace KiraTakip.Core.Entities;

public class ApplicationUser : IdentityUser<int>
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsActive { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; }
    
    // Navigation properties
    public PropertyOwner? PropertyOwner { get; set; }
    public Tenant? Tenant { get; set; }
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}