using System.ComponentModel.DataAnnotations;

namespace KiraTakip.Application.DTOs.Auth;

public class RefreshTokenDto
{
    [Required(ErrorMessage = "Access token gereklidir")]
    public string AccessToken { get; set; } = string.Empty;

    [Required(ErrorMessage = "Refresh token gereklidir")]
    public string RefreshToken { get; set; } = string.Empty;
}