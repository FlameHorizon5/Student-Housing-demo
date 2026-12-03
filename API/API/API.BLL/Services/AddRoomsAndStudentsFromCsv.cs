using API.Repository.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Cryptography;

namespace API.API.BLL.Services
{
    public class AddRoomsAndStudentsFromCsv
    {
        private readonly RoomService _roomService;
        private readonly StudentService _studentService;
        private readonly AuthenticationService _auth;

        public AddRoomsAndStudentsFromCsv(RoomService roomService, StudentService studentService, AuthenticationService auth)
        {
            _roomService = roomService;
            _studentService = studentService;
            _auth = auth;
        }

        public async Task Create(string filename)
        {
            using (StreamWriter writer = new StreamWriter("Student-Password.csv"))
            {
                writer.WriteLine("Email,Password");

                foreach (var item in File.ReadAllLines(filename).Skip(1))
                {
                    var fields = item.Split(',');

                    if (!string.IsNullOrWhiteSpace(fields[2]))
                    {
                        Student student = new Student(item);

                        string password = _auth.GeneratePassword();

                        student.PasswordHash = _auth.HashPassword(password);
                        student.MustChangePassword = true;

                        await _studentService.CreateWithId(student);

                        writer.WriteLine($"{student.Email},{password}");
                    }

                    await _roomService.CreateWithId(new Room(item));
                }
            }
        }
    }
}
