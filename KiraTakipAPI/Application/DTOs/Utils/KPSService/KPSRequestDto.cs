using System.Xml.Serialization;

namespace KiraTakip.Application.DTOs.Utils.KPSService;

public class KPSRequestDto
{
    [XmlElement("TCKimlikNo")]
    public long TcNumber { get; set; }
    [XmlElement("Ad")]
    public string FirstName { get; set; }
    [XmlElement("Soyad")]
    public string LastName { get; set; }
    [XmlElement("DogumYili")]
    public int BirthDate { get; set; }
}