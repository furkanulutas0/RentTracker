using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Property;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace KiraTakipAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PropertyController : ControllerBase
{
    private readonly IPropertyService _propertyService;

    public PropertyController(IPropertyService propertyService)
    {
        _propertyService = propertyService;
    }

    /// <summary>
    /// Get all properties with pagination and filtering
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<PagedResultDto<PropertySummaryDto>>> GetAll([FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _propertyService.GetAllAsync(parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülkler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get property by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<PropertyDto>> GetById(int id)
    {
        try
        {
            var property = await _propertyService.GetByIdAsync(id);
            if (property == null)
            {
                return NotFound(new { message = "Mülk bulunamadı." });
            }

            return Ok(property);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get properties by owner with pagination
    /// </summary>
    [HttpGet("owner/{ownerId}")]
    public async Task<ActionResult<PagedResultDto<PropertySummaryDto>>> GetByOwner(int ownerId, [FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _propertyService.GetByOwnerAsync(ownerId, parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk sahibinin mülkleri alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get properties by status
    /// </summary>
    [HttpGet("status/{status}")]
    public async Task<ActionResult<IEnumerable<PropertySummaryDto>>> GetByStatus(PropertyStatus status)
    {
        try
        {
            var properties = await _propertyService.GetByStatusAsync(status);
            return Ok(properties);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Duruma göre mülkler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Create a new property
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<PropertyDto>> Create([FromBody] CreatePropertyDto createDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var property = await _propertyService.CreateAsync(createDto);
            return CreatedAtAction(nameof(GetById), new { id = property.Id }, property);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk oluşturulurken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing property
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<PropertyDto>> Update(int id, [FromBody] UpdatePropertyDto updateDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var property = await _propertyService.UpdateAsync(id, updateDto);
            if (property == null)
            {
                return NotFound(new { message = "Mülk bulunamadı." });
            }

            return Ok(property);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk güncellenirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete a property (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            var result = await _propertyService.DeleteAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Mülk bulunamadı." });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk silinirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Check if property exists
    /// </summary>
    [HttpHead("{id}")]
    public async Task<ActionResult> Exists(int id)
    {
        try
        {
            var exists = await _propertyService.ExistsAsync(id);
            return exists ? Ok() : NotFound();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk kontrol edilirken bir hata oluştu.", error = ex.Message });
        }
    }
}