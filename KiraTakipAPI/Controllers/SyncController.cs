using KiraTakip.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KiraTakipAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SyncController : ControllerBase
{
    private readonly IUserTenantSyncService _syncService;

    public SyncController(IUserTenantSyncService syncService)
    {
        _syncService = syncService;
    }

    /// <summary>
    /// Synchronize all users and tenants
    /// </summary>
    [HttpPost("users-tenants")]
    public async Task<ActionResult> SyncUsersAndTenants()
    {
        try
        {
            await _syncService.SyncAllUsersAndTenantsAsync();
            return Ok(new { message = "Kullanıcı ve kiracı senkronizasyonu başarıyla tamamlandı." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Senkronizasyon sırasında bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Synchronize specific tenant with user data
    /// </summary>
    [HttpPost("tenant/{tenantId}/sync-with-user")]
    public async Task<ActionResult> SyncTenantWithUser(int tenantId)
    {
        try
        {
            var tenant = await _syncService.GetOrCreateTenantByUserIdAsync(tenantId);
            if (tenant == null)
            {
                return NotFound(new { message = "Kiracı bulunamadı." });
            }

            return Ok(new { message = "Kiracı kullanıcı bilgileriyle senkronize edildi.", tenant });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Senkronizasyon sırasında bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Synchronize specific user with tenant data
    /// </summary>
    [HttpPost("user/{userId}/sync-with-tenant")]
    public async Task<ActionResult> SyncUserWithTenant(int userId)
    {
        try
        {
            await _syncService.SyncTenantWithUserAsync(userId);
            return Ok(new { message = "Kullanıcı kiracı bilgileriyle senkronize edildi." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Senkronizasyon sırasında bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get or create tenant for user
    /// </summary>
    [HttpPost("user/{userId}/ensure-tenant")]
    public async Task<ActionResult> EnsureTenantForUser(int userId)
    {
        try
        {
            var tenant = await _syncService.GetOrCreateTenantByUserIdAsync(userId);
            if (tenant == null)
            {
                return BadRequest(new { message = "Kullanıcı bulunamadı veya kiracı rolüne sahip değil." });
            }

            return Ok(new { message = "Kiracı kaydı kontrol edildi/oluşturuldu.", tenant });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "İşlem sırasında bir hata oluştu.", error = ex.Message });
        }
    }
}

