using API.API.BLL;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class LightController : Controller
    {
        private readonly Client _client;

        public LightController(Client client)
        {
            _client = client;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _client.GetLightsAsync());
        }
    }
}
