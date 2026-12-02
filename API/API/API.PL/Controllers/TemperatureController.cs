using API.API.BLL;
using API.API.BLL.Services;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class TemperatureController : Controller
    {
        private readonly TemperatureService _service;

        public TemperatureController(TemperatureService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetTemperaturesAsync());
        }

    }
}
