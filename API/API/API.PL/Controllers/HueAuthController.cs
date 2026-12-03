using API.API.BLL;
using API.API.BLL.DTOs;
using API.API.DAL.Models;
using API.API.DAL.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class HueAuthController : Controller
    {
        private readonly HueAuthClient _hueAuthClient;
        private readonly HueConnectionRepository _hueConnectionRepository;
        private const int TEMP_HOUSE_ID = 1;      //  TODO: the logged-in student's house


        public HueAuthController (HueAuthClient hueAuthClient, HueConnectionRepository hueConnectionRepository)
        {
            _hueAuthClient = hueAuthClient;
            _hueConnectionRepository = hueConnectionRepository;
        }

        [HttpGet("connect")]
        public IActionResult ConnectHue()
        {
            var hueClientId = Environment.GetEnvironmentVariable("HUE_CLIENT_ID");
            var hueRedirectUri = Environment.GetEnvironmentVariable("HUE_REDIRECT_URI");

            var hueRedirectUriEscape = Uri.EscapeDataString(hueRedirectUri);

            var randomState = Guid.NewGuid().ToString();

            var url = $"https://api.meethue.com/v2/oauth2/authorize?client_id={hueClientId}&response_type=code&state={randomState}&redirect_uri={hueRedirectUriEscape}";

            Response.Cookies.Append("hue_state", randomState, new CookieOptions
            {
                HttpOnly = true,                      
                Secure = true,                         
                SameSite = SameSiteMode.Lax,             
                Expires = DateTimeOffset.Now.AddMinutes(10)   
            });

            return Redirect(url);
        }
        [HttpGet("callback")]
        public async Task<IActionResult> CallbackHue(string? code, string? state, string? error)
        {
            if (error != null)
            {
                return Redirect("/smart_devices.html?hue=denied");
            }
            var savedState = Request.Cookies["hue_state"];

            if(state != savedState || state == null)
            {
                return Redirect("/smart_devices.html?hue=error");

            }

            if (code == null)
            {
                return Redirect("/smart_devices.html?hue=error");
            }


            Response.Cookies.Delete("hue_state");

            var hueToken = await _hueAuthClient.ExchangeCodeAsync(code);
            var appKey = await _hueAuthClient.AppKeyAsync(hueToken.AccessToken);

            var connection = new HueConnection
            {
                HouseId = TEMP_HOUSE_ID,
                AccessToken = hueToken.AccessToken,
                RefreshToken = hueToken.RefreshToken,
                AppKey = appKey,
                ExpiresAt = DateTime.Now.AddSeconds(hueToken.ExpiresIn)
            };

            await _hueConnectionRepository.SaveConnectionAsync(connection);

            return Redirect("/smart_devices.html?hue=connected");

        }
    }
}
