using KiraTakip.Core.Enums;

namespace KiraTakip.Core.Entities;

public class Notification : BaseEntity
{
    public int UserId { get; set; }
    public NotificationType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime? SentAt { get; set; }
    public DeliveryStatus DeliveryStatus { get; set; }
    public string? RecipientContact { get; set; } // Email or phone number
    
    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
}