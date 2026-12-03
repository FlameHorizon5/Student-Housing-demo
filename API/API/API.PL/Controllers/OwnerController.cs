using API.API.BLL.DTOs;
using API.API.BLL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class OwnerController : Controller
    {
        private readonly OwnerService _service;

        public OwnerController(OwnerService service)
        {
            _service = service;
        }

        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterOwnerDto owner)
        {
            return Ok(await _service.Register(owner));
        }

        [Authorize(Roles = "Owner")]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            int id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return Ok(await _service.GetById(id));
        }
    }
}
