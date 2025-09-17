using KiraTakip.Core.Enums;

namespace KiraTakip.Core.Entities;

public class EmailLog : BaseEntity
{
    public string FromEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public DateTime ProcessedAt { get; set; }
    public string? ExcelFilePath { get; set; }
    public ProcessingStatus ProcessingStatus { get; set; }
    public string? ErrorMessage { get; set; }
    public int ProcessedPaymentsCount { get; set; }
}