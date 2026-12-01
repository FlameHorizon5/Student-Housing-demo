using API.API.BLL.DTOs;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Net.Http.Headers;
using System.Globalization;
using static System.Net.Mime.MediaTypeNames;
using static System.Net.WebRequestMethods;

namespace API.API.BLL
{
    public class Client
    {
        private HttpClient _HttpClient;

        public Client(HttpClient httpClient)
        {
            _HttpClient = httpClient;

            var bridgeIp= Environment.GetEnvironmentVariable("HUE_BRIDGE_IP");
            var appKey= Environment.GetEnvironmentVariable("HUE_APP_KEY");
            _HttpClient.BaseAddress = new Uri($"https://{bridgeIp}/clip/v2/resource/");
                
            _HttpClient.DefaultRequestHeaders.Add(
            "hue-application-key", appKey);
        }

        public async Task<string> GetLightsAsync()
        {

            return await _HttpClient.GetStringAsync("light");
        }

        public async Task<bool> SwitchLightAsync(string id, bool wantedState)
        {
            var lightUrl = $"light/{id}";
            var switchState = new {on = new { on = wantedState } };
            var response = await _HttpClient.PutAsJsonAsync(lightUrl, switchState);

            return response.IsSuccessStatusCode;

        }

        public async Task<List<HueTemperatureItem>> GetTemperaturesAsync()
        {
            var answer = await _HttpClient.GetFromJsonAsync<HueTemperatureAnswer>("temperature");
            return answer.Data; 
        }

        public async Task<List<HueDeviceItem>> GetDevicesAsync()
        {
            var answer = await _HttpClient.GetFromJsonAsync<HueDeviceAnswer>("device");
            return answer.Data;
        }

    }
}
