using API.API.BLL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.API.PL.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class StudentCsvController : Controller
    {
        private readonly AddRoomsAndStudentsFromCsv _csv;

        public StudentCsvController(AddRoomsAndStudentsFromCsv csv)
        {
            _csv = csv;
        }

        [Authorize(Roles = "Owner")]
        [HttpGet]
        public async Task<IActionResult> Load()
        {
            await _csv.Create("House-Student records.csv");
            return Ok();
        }

        // Emails and passwords of the students made by the CSV import
        [Authorize(Roles = "Owner")]
        [HttpGet("passwords")]
        public IActionResult ImportedPasswords()
        {
            return File(System.IO.File.ReadAllBytes("Student-Password.csv"), "text/csv", "Student-Password.csv");
        }

        // Emails and passwords of the students the owner made one by one
        [Authorize(Roles = "Owner")]
        [HttpGet("created")]
        public IActionResult CreatedPasswords()
        {
            return File(System.IO.File.ReadAllBytes("Created-Students.csv"), "text/csv", "Created-Students.csv");
        }
    }
}
