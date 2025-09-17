using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Tenant;
using KiraTakip.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KiraTakipAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TenantController : ControllerBase
{
    private readonly ITenantService _tenantService;

    public TenantController(ITenantService tenantService)
    {
        _tenantService = tenantService;
    }

    /// <summary>
    /// Get all tenants with pagination and filtering
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<PagedResultDto<TenantSummaryDto>>> GetAll([FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _tenantService.GetAllAsync(parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracılar alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get tenant by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<TenantDto>> GetById(int id)
    {
        try
        {
            var tenant = await _tenantService.GetByIdAsync(id);
            if (tenant == null)
            {
                return NotFound(new { message = "Kiracı bulunamadı." });
            }

            return Ok(tenant);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get tenants by property with pagination
    /// </summary>
    [HttpGet("property/{propertyId}")]
    public async Task<ActionResult<PagedResultDto<TenantSummaryDto>>> GetByProperty(int propertyId, [FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _tenantService.GetByPropertyAsync(propertyId, parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk kiracıları alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get tenant by user ID
    /// </summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<TenantDto>> GetByUserId(int userId)
    {
        try
        {
            var tenant = await _tenantService.GetByUserIdAsync(userId);
            if (tenant == null)
            {
                return NotFound(new { message = "Kullanıcıya ait kiracı bulunamadı." });
            }

            return Ok(tenant);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get tenant by email
    /// </summary>
    [HttpGet("email/{email}")]
    public async Task<ActionResult<TenantDto>> GetByEmail(string email)
    {
        try
        {
            var tenant = await _tenantService.GetByEmailAsync(email);
            if (tenant == null)
            {
                return NotFound(new { message = "Email adresine ait kiracı bulunamadı." });
            }

            return Ok(tenant);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get unassigned tenants (not assigned to any property)
    /// </summary>
    [HttpGet("unassigned")]
    public async Task<ActionResult<IEnumerable<TenantSummaryDto>>> GetUnassigned()
    {
        try
        {
            var tenants = await _tenantService.GetUnassignedTenantsAsync();
            return Ok(tenants);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Atanmamış kiracılar alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Create a new tenant
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<TenantDto>> Create([FromBody] CreateTenantDto createDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var tenant = await _tenantService.CreateAsync(createDto);
            return CreatedAtAction(nameof(GetById), new { id = tenant.Id }, tenant);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı oluşturulurken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing tenant
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<TenantDto>> Update(int id, [FromBody] UpdateTenantDto updateDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var tenant = await _tenantService.UpdateAsync(id, updateDto);
            if (tenant == null)
            {
                return NotFound(new { message = "Kiracı bulunamadı." });
            }

            return Ok(tenant);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı güncellenirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete a tenant (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            var result = await _tenantService.DeleteAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Kiracı bulunamadı." });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı silinirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Assign tenant to a property
    /// </summary>
    [HttpPost("{tenantId}/assign/{propertyId}")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult> AssignToProperty(int tenantId, int propertyId)
    {
        try
        {
            var result = await _tenantService.AssignToPropertyAsync(tenantId, propertyId);
            if (!result)
            {
                return BadRequest(new { message = "Kiracı mülke atanamadı. Kiracı veya mülk bulunamadı." });
            }

            return Ok(new { message = "Kiracı başarıyla mülke atandı." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı atanırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Unassign tenant from property
    /// </summary>
    [HttpPost("{tenantId}/unassign")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult> UnassignFromProperty(int tenantId)
    {
        try
        {
            var result = await _tenantService.UnassignFromPropertyAsync(tenantId);
            if (!result)
            {
                return BadRequest(new { message = "Kiracı mülkten çıkarılamadı. Kiracı bulunamadı." });
            }

            return Ok(new { message = "Kiracı başarıyla mülkten çıkarıldı." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı çıkarılırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Check if tenant exists
    /// </summary>
    [HttpHead("{id}")]
    public async Task<ActionResult> Exists(int id)
    {
        try
        {
            var exists = await _tenantService.ExistsAsync(id);
            return exists ? Ok() : NotFound();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı kontrol edilirken bir hata oluştu.", error = ex.Message });
        }
    }
}