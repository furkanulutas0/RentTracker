using System.ComponentModel.DataAnnotations;
using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Contract;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KiraTakipAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ContractController : ControllerBase
{
    private readonly IContractService _contractService;

    public ContractController(IContractService contractService)
    {
        _contractService = contractService;
    }

    /// <summary>
    /// Get all contracts with pagination and filtering
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<PagedResultDto<ContractSummaryDto>>> GetAll([FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _contractService.GetAllAsync(parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşmeler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get contract by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ContractDto>> GetById(int id)
    {
        try
        {
            var contract = await _contractService.GetByIdAsync(id);
            if (contract == null)
            {
                return NotFound(new { message = "Sözleşme bulunamadı." });
            }

            return Ok(contract);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get contracts by property with pagination
    /// </summary>
    [HttpGet("property/{propertyId}")]
    public async Task<ActionResult<PagedResultDto<ContractSummaryDto>>> GetByProperty(int propertyId, [FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _contractService.GetByPropertyAsync(propertyId, parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Mülk sözleşmeleri alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get contracts by tenant with pagination
    /// </summary>
    [HttpGet("tenant/{tenantId}")]
    public async Task<ActionResult<PagedResultDto<ContractSummaryDto>>> GetByTenant(int tenantId, [FromQuery] PaginationParametersDto parameters)
    {
        try
        {
            var result = await _contractService.GetByTenantAsync(tenantId, parameters);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Kiracı sözleşmeleri alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get contracts by status
    /// </summary>
    [HttpGet("status/{status}")]
    public async Task<ActionResult<IEnumerable<ContractSummaryDto>>> GetByStatus(ContractStatus status)
    {
        try
        {
            var contracts = await _contractService.GetByStatusAsync(status);
            return Ok(contracts);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Duruma göre sözleşmeler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get expiring contracts (within specified days)
    /// </summary>
    [HttpGet("expiring")]
    public async Task<ActionResult<IEnumerable<ContractSummaryDto>>> GetExpiring([FromQuery] int daysAhead = 30)
    {
        try
        {
            var contracts = await _contractService.GetExpiringContractsAsync(daysAhead);
            return Ok(contracts);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Süresi dolacak sözleşmeler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get expired contracts
    /// </summary>
    [HttpGet("expired")]
    public async Task<ActionResult<IEnumerable<ContractSummaryDto>>> GetExpired()
    {
        try
        {
            var contracts = await _contractService.GetExpiredContractsAsync();
            return Ok(contracts);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Süresi dolmuş sözleşmeler alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Get active contract for a property
    /// </summary>
    [HttpGet("property/{propertyId}/active")]
    public async Task<ActionResult<ContractDto>> GetActiveByProperty(int propertyId)
    {
        try
        {
            var contract = await _contractService.GetActiveContractByPropertyAsync(propertyId);
            if (contract == null)
            {
                return NotFound(new { message = "Bu mülk için aktif sözleşme bulunamadı." });
            }

            return Ok(contract);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Aktif sözleşme alınırken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Create a new contract and automatically generate payment schedule
    /// This will create all monthly rent payments and deposit payment for the contract duration
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<ContractDto>> Create([FromBody] CreateContractDto createDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var contract = await _contractService.CreateAsync(createDto);
            return CreatedAtAction(nameof(GetById), new { id = contract.Id }, contract);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme oluşturulurken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Update an existing contract
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult<ContractDto>> Update(int id, [FromBody] UpdateContractDto updateDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var contract = await _contractService.UpdateAsync(id, updateDto);
            if (contract == null)
            {
                return NotFound(new { message = "Sözleşme bulunamadı." });
            }

            return Ok(contract);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme güncellenirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete a contract (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> Delete(int id)
    {
        try
        {
            var result = await _contractService.DeleteAsync(id);
            if (!result)
            {
                return NotFound(new { message = "Sözleşme bulunamadı." });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme silinirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Renew a contract with new end date and optionally new rent
    /// </summary>
    [HttpPost("{id}/renew")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult> RenewContract(int id, [FromBody] RenewContractDto renewDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var result = await _contractService.RenewContractAsync(id, renewDto.NewEndDate, renewDto.NewMonthlyRent);
            if (!result)
            {
                return BadRequest(new { message = "Sözleşme yenilenemedi. Sözleşme bulunamadı." });
            }

            return Ok(new { message = "Sözleşme başarıyla yenilendi." });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme yenilenirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Terminate a contract
    /// </summary>
    [HttpPost("{id}/terminate")]
    [Authorize(Roles = "Admin,PropertyOwner")]
    public async Task<ActionResult> TerminateContract(int id, [FromBody] TerminateContractDto terminateDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var result = await _contractService.TerminateContractAsync(id, terminateDto.TerminationDate);
            if (!result)
            {
                return BadRequest(new { message = "Sözleşme feshedilemedi. Sözleşme bulunamadı." });
            }

            return Ok(new { message = "Sözleşme başarıyla feshedildi." });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme feshedilirken bir hata oluştu.", error = ex.Message });
        }
    }

    /// <summary>
    /// Check if contract exists
    /// </summary>
    [HttpHead("{id}")]
    public async Task<ActionResult> Exists(int id)
    {
        try
        {
            var exists = await _contractService.ExistsAsync(id);
            return exists ? Ok() : NotFound();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Sözleşme kontrol edilirken bir hata oluştu.", error = ex.Message });
        }
    }
}

// Supporting DTOs for contract operations
public class RenewContractDto
{
    [Required(ErrorMessage = "Yeni bitiş tarihi gereklidir")]
    public DateTime NewEndDate { get; set; }

    [Range(0.01, double.MaxValue, ErrorMessage = "Aylık kira bedeli 0'dan büyük olmalıdır")]
    public decimal? NewMonthlyRent { get; set; }
}

public class TerminateContractDto
{
    [Required(ErrorMessage = "Fesih tarihi gereklidir")]
    public DateTime TerminationDate { get; set; }
}