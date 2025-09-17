using System.ComponentModel.DataAnnotations;

namespace KiraTakip.Application.DTOs.Tenant;

public class CreateTenantDto
{
    [Required(ErrorMessage = "Kullanıcı seçilmelidir")]
    public int UserId { get; set; }

    public int? PropertyId { get; set; }

    [Required(ErrorMessage = "Ad gereklidir")]
    [StringLength(50, ErrorMessage = "Ad en fazla 50 karakter olabilir")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Soyad gereklidir")]
    [StringLength(50, ErrorMessage = "Soyad en fazla 50 karakter olabilir")]
    public string LastName { get; set; } = string.Empty;

    [StringLength(11, ErrorMessage = "TC Kimlik Numarası 11 karakter olmalıdır")]
    [RegularExpression(@"^\d{11}$", ErrorMessage = "TC Kimlik Numarası geçerli formatda olmalıdır")]
    public string? TcNumber { get; set; }

    [StringLength(10, ErrorMessage = "Vergi Numarası en fazla 10 karakter olabilir")]
    public string? TaxNumber { get; set; }

    [Required(ErrorMessage = "Telefon numarası gereklidir")]
    [Phone(ErrorMessage = "Geçerli bir telefon numarası giriniz")]
    [StringLength(15, ErrorMessage = "Telefon numarası en fazla 15 karakter olabilir")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email adresi gereklidir")]
    [EmailAddress(ErrorMessage = "Geçerli bir email adresi giriniz")]
    [StringLength(100, ErrorMessage = "Email adresi en fazla 100 karakter olabilir")]
    public string Email { get; set; } = string.Empty;

    [StringLength(100, ErrorMessage = "Şirket adı en fazla 100 karakter olabilir")]
    public string? CompanyName { get; set; }

    [StringLength(100, ErrorMessage = "Acil durum iletişim bilgisi en fazla 100 karakter olabilir")]
    public string? EmergencyContact { get; set; }

    public string? Photo { get; set; }
}