using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KiraTakip.Application.Interfaces;
using KiraTakip.Application.DTOs.Payment;
using KiraTakip.Application.DTOs.Common;
using KiraTakip.Core.Enums;

namespace KiraTakipAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        /// <summary>
        /// Get all payments with pagination
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PagedResultDto<PaymentSummaryDto>>> GetAllPayments([FromQuery] PaginationParametersDto parameters)
        {
            try
            {
                var result = await _paymentService.GetAllAsync(parameters);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get payment by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<PaymentDto>> GetPaymentById(int id)
        {
            try
            {
                var payment = await _paymentService.GetByIdAsync(id);
                if (payment == null)
                    return NotFound("Payment not found.");

                return Ok(payment);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get payments by tenant ID
        /// </summary>
        [HttpGet("tenant/{tenantId}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PagedResultDto<PaymentSummaryDto>>> GetPaymentsByTenant(int tenantId, [FromQuery] PaginationParametersDto parameters)
        {
            try
            {
                var result = await _paymentService.GetByTenantAsync(tenantId, parameters);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get payments by contract ID
        /// </summary>
        [HttpGet("contract/{contractId}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PagedResultDto<PaymentSummaryDto>>> GetPaymentsByContract(int contractId, [FromQuery] PaginationParametersDto parameters)
        {
            try
            {
                var result = await _paymentService.GetByContractAsync(contractId, parameters);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get payments by status
        /// </summary>
        [HttpGet("status/{status}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PagedResultDto<PaymentSummaryDto>>> GetPaymentsByStatus(PaymentStatus status, [FromQuery] PaginationParametersDto parameters)
        {
            try
            {
                var result = await _paymentService.GetByStatusAsync(status, parameters);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get overdue payments
        /// </summary>
        [HttpGet("overdue")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PagedResultDto<PaymentSummaryDto>>> GetOverduePayments([FromQuery] PaginationParametersDto parameters)
        {
            try
            {
                var result = await _paymentService.GetOverduePaymentsAsync(parameters);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get upcoming payments (next 30 days by default)
        /// </summary>
        [HttpGet("upcoming")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<IEnumerable<PaymentSummaryDto>>> GetUpcomingPayments([FromQuery] int days = 30)
        {
            try
            {
                var result = await _paymentService.GetUpcomingPaymentsAsync(days);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get total payment amount by tenant
        /// </summary>
        [HttpGet("total/tenant/{tenantId}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<decimal>> GetTotalAmountByTenant(int tenantId)
        {
            try
            {
                var total = await _paymentService.GetTotalAmountByTenantAsync(tenantId);
                return Ok(total);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Get total payment amount by contract
        /// </summary>
        [HttpGet("total/contract/{contractId}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<decimal>> GetTotalAmountByContract(int contractId)
        {
            try
            {
                var total = await _paymentService.GetTotalAmountByContractAsync(contractId);
                return Ok(total);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Create a new payment
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PaymentDto>> CreatePayment([FromBody] CreatePaymentDto createPaymentDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var payment = await _paymentService.CreateAsync(createPaymentDto);
                return CreatedAtAction(nameof(GetPaymentById), new { id = payment.Id }, payment);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Update an existing payment
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult<PaymentDto>> UpdatePayment(int id, [FromBody] UpdatePaymentDto updatePaymentDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var payment = await _paymentService.UpdateAsync(id, updatePaymentDto);
                if (payment == null)
                    return NotFound("Payment not found.");

                return Ok(payment);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Mark payment as paid
        /// </summary>
        [HttpPost("{id}/mark-paid")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult> MarkPaymentAsPaid(int id, [FromBody] MarkPaymentAsPaidDto markAsPaidDto)
        {
            try
            {
                var success = await _paymentService.MarkAsPaidAsync(id, markAsPaidDto.TransactionId);
                if (!success)
                    return NotFound("Payment not found.");

                return Ok("Payment marked as paid successfully.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Mark payment as failed
        /// </summary>
        [HttpPost("{id}/mark-failed")]
        [Authorize(Roles = "Admin,PropertyOwner")]
        public async Task<ActionResult> MarkPaymentAsFailed(int id, [FromBody] MarkPaymentAsFailedDto markAsFailedDto)
        {
            try
            {
                var success = await _paymentService.MarkAsFailedAsync(id, markAsFailedDto.Reason);
                if (!success)
                    return NotFound("Payment not found.");

                return Ok("Payment marked as failed successfully.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Delete a payment (soft delete)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeletePayment(int id)
        {
            try
            {
                var success = await _paymentService.DeleteAsync(id);
                if (!success)
                    return NotFound("Payment not found.");

                return Ok("Payment deleted successfully.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }

    // Supporting DTOs for specific actions
    public class MarkPaymentAsPaidDto
    {
        public string? TransactionId { get; set; }
    }

    public class MarkPaymentAsFailedDto
    {
        public string? Reason { get; set; }
    }
}