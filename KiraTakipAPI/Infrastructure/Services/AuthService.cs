using KiraTakip.Application.DTOs.Auth;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Enums;
using KiraTakip.Core.Interfaces;
using KiraTakip.Core.Settings;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BCrypt.Net;

namespace KiraTakip.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IJwtService _jwtService;
    private readonly JwtSettings _jwtSettings;

    public AuthService(
        IUnitOfWork unitOfWork,
        IJwtService jwtService,
        IOptions<JwtSettings> jwtSettings)
    {
        _unitOfWork = unitOfWork;
        _jwtService = jwtService;
        _jwtSettings = jwtSettings.Value;
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto loginDto)
    {
        var user = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == loginDto.Email && !u.IsDeleted);
        
        if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
        {
            return null;
        }

        if (!user.IsActive)
        {
            return null;
        }

        return await GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto?> RegisterAsync(RegisterDto registerDto)
    {
        // Check if user already exists
        var existingUser = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == registerDto.Email);
        if (existingUser != null && existingUser.IsDeleted != false)
        {
            return null;
        }

        // Create new user
        var user = new ApplicationUser
        {
            Email = registerDto.Email,
            UserName = registerDto.Email,
            NormalizedEmail = registerDto.Email.ToUpper(),
            NormalizedUserName = registerDto.Email.ToUpper(),
            FirstName = registerDto.FirstName,
            LastName = registerDto.LastName,
            PhoneNumber = registerDto.PhoneNumber,
            Role = registerDto.Role,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            EmailConfirmed = false,
            PhoneNumberConfirmed = false,
            TwoFactorEnabled = false,
            LockoutEnabled = true,
            AccessFailedCount = 0
        };

        await _unitOfWork.Users.AddAsync(user);
        await _unitOfWork.CompleteAsync();

        // Create role-specific entity
        switch (registerDto.Role)
        {
            case UserRole.Admin:
                var adminOwner = new PropertyOwner
                {
                    UserId = user.Id,
                    CompanyName = registerDto.CompanyName,
                    TaxNumber = registerDto.TaxNumber,
                    Phone = registerDto.PhoneNumber ?? string.Empty,
                    Address = registerDto.Address ?? string.Empty,
                    CreatedAt = DateTime.UtcNow
                };
                await _unitOfWork.PropertyOwners.AddAsync(adminOwner);
                break;
            case UserRole.PropertyOwner:
                var propertyOwner = new PropertyOwner
                {
                    UserId = user.Id,
                    CompanyName = registerDto.CompanyName,
                    TaxNumber = registerDto.TaxNumber,
                    Phone = registerDto.PhoneNumber ?? string.Empty,
                    Address = registerDto.Address ?? string.Empty,
                    CreatedAt = DateTime.UtcNow
                };
                await _unitOfWork.PropertyOwners.AddAsync(propertyOwner);
                break;

            case UserRole.Tenant:
                // Don't create Tenant entity here - let TenantService handle tenant creation
                // This prevents duplicate tenant creation issues
                break;
        }

        await _unitOfWork.CompleteAsync();

        return await GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto?> RefreshTokenAsync(RefreshTokenDto refreshTokenDto)
    {
        var principal = _jwtService.GetPrincipalFromExpiredToken(refreshTokenDto.AccessToken);
        if (principal == null)
        {
            return null;
        }

        var userIdClaim = principal.FindFirst("UserId")?.Value;
        if (!int.TryParse(userIdClaim, out var userId))
        {
            return null;
        }

        var user = await _unitOfWork.Users.GetByIdAsync(userId);
        if (user == null || user.RefreshToken != refreshTokenDto.RefreshToken || 
            user.RefreshTokenExpiryTime <= DateTime.UtcNow)
        {
            return null;
        }

        return await GenerateAuthResponse(user);
    }

    public async Task<bool> RevokeTokenAsync(int userId)
    {
        var user = await _unitOfWork.Users.GetByIdAsync(userId);
        if (user == null)
        {
            return false;
        }

        user.RefreshToken = null;
        user.RefreshTokenExpiryTime = null;
        _unitOfWork.Users.Update(user);
        await _unitOfWork.CompleteAsync();

        return true;
    }

    public async Task<bool> ValidateTokenAsync(string token)
    {
        try
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var validationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.Secret)),
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidIssuer = _jwtSettings.Issuer,
                ValidAudience = _jwtSettings.Audience,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };

            var principal = tokenHandler.ValidateToken(token, validationParameters, out var validatedToken);
            
            if (validatedToken is not JwtSecurityToken jwtToken || 
                !jwtToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
            {
                return false;
            }

            var userIdClaim = principal.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out var userId))
            {
                return false;
            }

            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            return user != null && user.IsActive && !user.IsDeleted;
        }
        catch
        {
            return false;
        }
    }

    private async Task<AuthResponseDto> GenerateAuthResponse(ApplicationUser user)
    {
        var accessToken = _jwtService.GenerateAccessToken(user);
        var refreshToken = _jwtService.GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationInDays);
        user.LastLoginAt = DateTime.UtcNow;

        _unitOfWork.Users.Update(user);
        await _unitOfWork.CompleteAsync();

        return new AuthResponseDto
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role,
            Token = accessToken,
            RefreshToken = refreshToken,
            TokenExpiration = DateTime.UtcNow.AddMinutes(_jwtSettings.ExpirationInMinutes)
        };
    }
}