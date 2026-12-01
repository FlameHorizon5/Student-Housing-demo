using API.API.BLL.DTOs;

namespace API.API.BLL.Interfaces
{
    public interface ITemperatureService
    {
        public Task<List<GetTemperatureDto>> GetTemperaturesAsync();
    }
}
