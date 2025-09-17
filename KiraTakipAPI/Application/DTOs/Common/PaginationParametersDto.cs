using System.ComponentModel.DataAnnotations;

namespace KiraTakip.Application.DTOs.Common;

public class PaginationParametersDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Sayfa numarası 1'den büyük olmalıdır")]
    public int Page { get; set; } = 1;

    [Range(1, 100, ErrorMessage = "Sayfa boyutu 1-100 arasında olmalıdır")]
    public int PageSize { get; set; } = 10;

    public string? SearchTerm { get; set; }
    public string? SortBy { get; set; }
    public bool SortDescending { get; set; } = false;
}