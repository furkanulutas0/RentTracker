using KiraTakip.Application.DTOs.Utils.KPSService;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace KiraTakip.Application.Interfaces
{
    public interface IKPSService
    {
        Task<KPSResponseDto> ValidateCustomerTCNumber(KPSRequestDto kPSRequestDto);
    }
}
