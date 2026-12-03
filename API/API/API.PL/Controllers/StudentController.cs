using API.API.BLL.DTOs;
using API.API.BLL.Services;
using API.Repository.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class StudentController : Controller
    {
        private readonly StudentService _service;

        public StudentController(StudentService service)
        {
            _service = service;
        }

        [Authorize(Roles = "Student")]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            int id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            return Ok(await _service.GetById(id));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            return Ok(await _service.GetById(id));
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAll());
        }

        [Authorize(Roles = "Owner")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateStudentDto student)
        {
            bool emailSent = await _service.Create(student);
            return Ok(new { emailSent = emailSent });
        }

        [HttpPut("password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto password)
        {
            int id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            await _service.ChangePassword(id, password.Password);
            return Ok();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(GetStudentDto student)
        {
            student.Id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            await _service.Update(student);
            return Ok();
        }

        [Authorize(Roles = "Owner")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.Delete(id);
            return Ok();
        }


    }
}
