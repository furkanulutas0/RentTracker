using KiraTakip.Application.DTOs.Utils.KPSService;
using KiraTakip.Application.Interfaces;
using KiraTakip.Core.Interfaces;
using System.Text;
using System.Xml;

namespace KiraTakipAPI.Infrastructure.Services;

public class KPSService : IKPSService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly HttpClient _httpClient;

    public KPSService(IUnitOfWork unitOfWork, HttpClient httpClient)
    {
        _unitOfWork = unitOfWork;
        _httpClient = httpClient;
    }

    public async Task<KPSResponseDto> ValidateCustomerTCNumber(KPSRequestDto kpsRequestDto)
    {
        try
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(kpsRequestDto.FirstName) ||
                string.IsNullOrWhiteSpace(kpsRequestDto.LastName) ||
                kpsRequestDto.TcNumber <= 0)
            {
                throw new ArgumentException("TC Kimlik No, Ad ve Soyad alanları geçerli olmalıdır.");
            }

            // Create SOAP envelope
            var soapEnvelope = CreateSoapEnvelope(kpsRequestDto);
            var content = new StringContent(soapEnvelope, Encoding.UTF8, "text/xml");
            
            // Add required SOAP headers
            content.Headers.Add("SOAPAction", "http://tckimlik.nvi.gov.tr/WS/TCKimlikNoDogrula");
            
            // Make the request
            var response = await _httpClient.PostAsync("https://tckimlik.nvi.gov.tr/Service/KPSPublic.asmx", content);

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"KPS servisi hatası: {response.StatusCode}");
            }

            // Parse the SOAP response
            var responseContent = await response.Content.ReadAsStringAsync();
            var isValid = ParseSoapResponse(responseContent);

            return new KPSResponseDto
            {
                CustomerTCNumberValidationResult = isValid
            };
        }
        catch (ArgumentException)
        {
            throw;
        }
        catch (HttpRequestException ex)
        {
            throw new Exception("KPS servisine bağlanırken hata oluştu.", ex);
        }
        catch (Exception ex)
        {
            throw new Exception($"TC kimlik doğrulama hatası: {ex.Message}", ex);
        }
    }

    private string CreateSoapEnvelope(KPSRequestDto request)
    {
        // Clean and format the data
        var tcNumber = request.TcNumber.ToString();
        var firstName = request.FirstName.Trim().ToUpperInvariant();
        var lastName = request.LastName.Trim().ToUpperInvariant();
        var birthYear = request.BirthDate;

        return $@"<?xml version=""1.0"" encoding=""utf-8""?>
<soap:Envelope xmlns:xsi=""http://www.w3.org/2001/XMLSchema-instance"" xmlns:xsd=""http://www.w3.org/2001/XMLSchema"" xmlns:soap=""http://schemas.xmlsoap.org/soap/envelope/"">
  <soap:Body>
    <TCKimlikNoDogrula xmlns=""http://tckimlik.nvi.gov.tr/WS"">
      <TCKimlikNo>{tcNumber}</TCKimlikNo>
      <Ad>{firstName}</Ad>
      <Soyad>{lastName}</Soyad>
      <DogumYili>{birthYear}</DogumYili>
    </TCKimlikNoDogrula>
  </soap:Body>
</soap:Envelope>";
    }

    private bool ParseSoapResponse(string responseXml)
    {
        try
        {
            var doc = new XmlDocument();
            doc.LoadXml(responseXml);

            // Create namespace manager for SOAP response
            var nsManager = new XmlNamespaceManager(doc.NameTable);
            nsManager.AddNamespace("soap", "http://schemas.xmlsoap.org/soap/envelope/");
            nsManager.AddNamespace("tck", "http://tckimlik.nvi.gov.tr/WS");

            // Look for the result node
            var resultNode = doc.SelectSingleNode("//tck:TCKimlikNoDogrulaResult", nsManager);
            
            if (resultNode != null)
            {
                return bool.Parse(resultNode.InnerText);
            }

            // Fallback: try without namespace
            resultNode = doc.SelectSingleNode("//TCKimlikNoDogrulaResult");
            if (resultNode != null)
            {
                return bool.Parse(resultNode.InnerText);
            }

            return false;
        }
        catch (Exception)
        {
            return false;
        }
    }
}
