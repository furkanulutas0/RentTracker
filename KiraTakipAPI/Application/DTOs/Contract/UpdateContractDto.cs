using System.ComponentModel.DataAnnotations;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Contract;

public class UpdateContractDto
{
    [Required(ErrorMessage = "Başlangıç tarihi gereklidir")]
    public DateTime StartDate { get; set; }

    [Required(ErrorMessage = "Bitiş tarihi gereklidir")]
    public DateTime EndDate { get; set; }

    [Required(ErrorMessage = "Aylık kira bedeli gereklidir")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Aylık kira bedeli 0'dan büyük olmalıdır")]
    public decimal MonthlyRent { get; set; }

    [Required(ErrorMessage = "Depozito miktarı gereklidir")]
    [Range(0, double.MaxValue, ErrorMessage = "Depozito miktarı 0 veya daha büyük olmalıdır")]
    public decimal Deposit { get; set; }

    [Required(ErrorMessage = "Yıllık artış oranı gereklidir")]
    [Range(0, 100, ErrorMessage = "Yıllık artış oranı 0-100 arasında olmalıdır")]
    public decimal AnnualIncreaseRate { get; set; }

    [Required(ErrorMessage = "Ödeme günü gereklidir")]
    [Range(1, 31, ErrorMessage = "Ödeme günü 1-31 arasında olmalıdır")]
    public int PaymentDay { get; set; }

    public string? ContractFile { get; set; }

    [Required(ErrorMessage = "Sözleşme durumu seçilmelidir")]
    public ContractStatus Status { get; set; }

    // Custom validation method
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var results = new List<ValidationResult>();

        if (EndDate <= StartDate)
        {
            results.Add(new ValidationResult(
                "Bitiş tarihi başlangıç tarihinden sonra olmalıdır",
                new[] { nameof(EndDate) }));
        }

        return results;
    }
}