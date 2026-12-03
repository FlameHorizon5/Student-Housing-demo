using API.API.BLL.DTOs;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;

namespace API.API.BLL
{
    public class HueAuthClient
    {
        private HttpClient _HttpClient;

        public HueAuthClient(HttpClient httpClient)
        {
            _HttpClient = httpClient;

            var clientId = Environment.GetEnvironmentVariable("HUE_CLIENT_ID");
            var clientSecret = Environment.GetEnvironmentVariable("HUE_CLIENT_SECRET");
            _HttpClient.BaseAddress = new Uri($"https://api.meethue.com/");

            var credentialBytes = Encoding.UTF8.GetBytes($"{clientId}:{clientSecret}");
            var encodedCredentials = Convert.ToBase64String(credentialBytes);

            _HttpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", encodedCredentials);
        }

        public async Task<HueToken> ExchangeCodeAsync(string code) {
            var redirectUri = Environment.GetEnvironmentVariable("HUE_REDIRECT_URI");

            var form = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "authorization_code",
                ["code"] = code,
                ["redirect_uri"] = redirectUri
            });

            var response = await _HttpClient.PostAsync("v2/oauth2/token", form);

            return await response.Content.ReadFromJsonAsync <HueToken>();
        }

        public async Task<string> AppKeyAsync(string accessToken)
        {
            var pairRequest = new HttpRequestMessage(HttpMethod.Put, "route/api/0/config");
            pairRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            pairRequest.Content = JsonContent.Create(new { linkbutton = true });

            await _HttpClient.SendAsync(pairRequest);

            var codeRequest = new HttpRequestMessage(HttpMethod.Post, "route/api");
            codeRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            codeRequest.Content = JsonContent.Create(new { devicetype = "HouseMate#server" });

            var response = await _HttpClient.SendAsync(codeRequest);

            var results = await response.Content.ReadFromJsonAsync<List<HueLinkResult>>();

            return results[0].Success.Username;
        }
    }
}
