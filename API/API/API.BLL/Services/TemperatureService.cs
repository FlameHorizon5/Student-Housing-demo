using API.API.BLL.DTOs;
using API.API.BLL.Interfaces;

namespace API.API.BLL.Services
{
    public class TemperatureService : ITemperatureService
    {
        private readonly Client _client;

        public TemperatureService(Client client)
        {
            _client = client;
        }

        public async Task<List<GetTemperatureDto>> GetTemperaturesAsync()
        {
            var result = new List<GetTemperatureDto>();
            var temperatures = await _client.GetTemperaturesAsync();
            var devices = await _client.GetDevicesAsync();

            foreach (var temperature in temperatures)
            {
                var device = devices.FirstOrDefault(d => d.Id == temperature.Owner.Rid);
                var name = device != null ? device.Metadata.Name : "Unknown";
                var temp = temperature.Temperature.TemperatureReport.Temperature;

                result.Add(new GetTemperatureDto { Name = name, Temperature = temp });

            }
            return result;
        }


    }
}
