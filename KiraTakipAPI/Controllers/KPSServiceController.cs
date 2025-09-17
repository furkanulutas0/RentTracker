using KiraTakip.Application.DTOs.Common;
using KiraTakip.Application.DTOs.Utils.KPSService;
using KiraTakip.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KiraTakipAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class KPSServiceController : ControllerBase
{
    private readonly IKPSService _kpsService;

    public KPSServiceController(IKPSService kpsService)
    {
        _kpsService = kpsService;
    }

    [HttpPost]
    public async Task<ActionResult<PagedResultDto<KPSResponseDto>>> ValidateCustomerTcNumber([FromBody] KPSRequestDto kpsRequestDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var result = await _kpsService.ValidateCustomerTCNumber(kpsRequestDto);

            if (!result.CustomerTCNumberValidationResult)
            {
                return BadRequest( new {message = "Girilen bilgiler TC No ile eşleşmiyor!"});
            }

            return Ok(result);
        }
        catch (ArgumentException ex)
        {

            return BadRequest(new {message = ex.Message});

        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Doğrulama işlemi yapılırken bir hata oluştu!" });
        }
    }

}

