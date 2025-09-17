using System.ComponentModel.DataAnnotations;
using KiraTakip.Core.Enums;

namespace KiraTakip.Application.DTOs.Auth;

public class RegisterDto
{
    [Required(ErrorMessage = "Email adresi gereklidir")]
    [EmailAddress(ErrorMessage = "Geçerli bir email adresi giriniz")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre gereklidir")]
    [MinLength(6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string Password { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ad gereklidir")]
    [MaxLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Soyad gereklidir")]
    [MaxLength(50)]
    public string LastName { get; set; } = string.Empty;

    [Phone(ErrorMessage = "Geçerli bir telefon numarası giriniz")]
    public string? PhoneNumber { get; set; }

    [Required(ErrorMessage = "Rol gereklidir")]
    public UserRole Role { get; set; }

    // PropertyOwner için ek bilgiler
    public string? CompanyName { get; set; }
    public string? TaxNumber { get; set; }
    public string? Address { get; set; }

    // Tenant için ek bilgiler
    public string? TcNumber { get; set; }
    public string? EmergencyContact { get; set; }
}