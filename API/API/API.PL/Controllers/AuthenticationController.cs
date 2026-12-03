using API.API.BLL.DTOs;
using API.API.BLL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class AuthenticationController : Controller
    {
        private readonly AuthenticationService _service;

        public AuthenticationController(AuthenticationService service)
        {
            _service = service;
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto login)
        {
            var result = await _service.Login(login);
            if (result == null)
                return Unauthorized();

            return Ok(new { token = result.Value.Token, role = result.Value.Role, mustChangePassword = result.Value.MustChangePassword });
        }
    }
}
