using API.API.BLL.DTOs;
using API.API.BLL.Interfaces;
using API.API.DAL.Repositories;
using API.Repository.Models;
using AutoMapper;

namespace API.API.BLL.Services
{
    public class StudentService : IStudentService
    {
        private readonly StudentRepository _repo;
        private readonly IMapper _mapper;
        private readonly AuthenticationService _auth;

        public StudentService(StudentRepository repo, IMapper mapper, AuthenticationService auth)
        {
            _repo = repo;
            _mapper = mapper;
            _auth = auth;
        }

        public async Task Create(CreateStudentDto student)
        {
            Student createable = _mapper.Map<Student>(student);
            string password = _auth.GeneratePassword();
            createable.PasswordHash = _auth.HashPassword(password);
            await _repo.Create(createable);

            if (!File.Exists("Created-Students.csv"))
            {
                File.WriteAllText("Created-Students.csv", "Email,Password" + Environment.NewLine);
            }
            File.AppendAllText("Created-Students.csv", $"{createable.Email},{password}" + Environment.NewLine);
        }

        public async Task ChangePassword(int id, string password)
        {
            Student student = await _repo.GetById(id);
            student.PasswordHash = _auth.HashPassword(password);
            await _repo.Update(student);
        }

        public async Task CreateWithId(Student student)
        {
            await _repo.Create(student);
        }

        public async Task Delete(int id)
        {
            await _repo.Delete(id);
        }

        public async Task<List<Student>> GetAll()
        {
            return await _repo.GetAll();
        }

        public async Task<Student> GetById(int id)
        {
            return await _repo.GetById(id);
        }

        public async Task Update(GetStudentDto student)
        {
            Student updateable = _mapper.Map<Student>(student);
            await _repo.Update(updateable);
        }
    }
}
