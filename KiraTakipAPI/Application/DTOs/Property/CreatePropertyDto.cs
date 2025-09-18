using System.ComponentModel.DataAnnotations;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Property;

public class CreatePropertyDto
{
    [Required(ErrorMessage = "Mülk sahibi seçilmelidir")]
    public int OwnerId { get; set; } // This should be the UserId of the PropertyOwner

    [Required(ErrorMessage = "Başlık gereklidir")]
    [StringLength(200, ErrorMessage = "Başlık en fazla 200 karakter olabilir")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Adres gereklidir")]
    [StringLength(500, ErrorMessage = "Adres en fazla 500 karakter olabilir")]
    public string Address { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mülk türü seçilmelidir")]
    public PropertyType PropertyType { get; set; }

    [Required(ErrorMessage = "Metrekare bilgisi gereklidir")]
    [Range(1, 10000, ErrorMessage = "Metrekare 1-10000 arasında olmalıdır")]
    public decimal AreaSqm { get; set; }

    [Required(ErrorMessage = "Kat bilgisi gereklidir")]
    [Range(-5, 100, ErrorMessage = "Kat -5 ile 100 arasında olmalıdır")]
    public int Floor { get; set; }

    [Required(ErrorMessage = "Durum seçilmelidir")]
    public PropertyStatus Status { get; set; }

    [StringLength(1000, ErrorMessage = "Açıklama en fazla 1000 karakter olabilir")]
    public string? Description { get; set; }

    public string? Photos { get; set; } // JSON array of photo URLs
}