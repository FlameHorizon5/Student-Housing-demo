using API.API.BLL;
using API.API.BLL.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class HueAuthController : Controller
    {
        private readonly HueAuthClient _hueAuthClient;

        public HueAuthController (HueAuthClient hueAuthClient)
        {
            _hueAuthClient = hueAuthClient;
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

            //return Redirect("/smart_devices.html?hue=connected");
            return Ok($"Got tokens, valid for {hueToken.ExpiresIn} seconds. Key lenght: {appKey.Length}");

        }
    }
}
