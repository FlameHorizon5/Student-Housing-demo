using API.API.BLL.DTOs;
using API.API.DAL.Models;
using API.API.DAL.Repositories;
using API.Repository.Models;
using DotNetEnv;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace API.API.BLL.Services
{
    public class AuthenticationService
    {
        private readonly IConfiguration _config;
        private readonly StudentRepository _studentRepo;
        private readonly OwnerRepository _ownerRepo;

        public AuthenticationService(IConfiguration config, StudentRepository studentRepo, OwnerRepository ownerRepo)
        {
            _config = config;
            _studentRepo = studentRepo;
            _ownerRepo = ownerRepo;
        }

        public async Task<(string Token, string Role, bool MustChangePassword)?> Login(LoginDto login)
        {
            Student student = await _studentRepo.GetByEmail(login.Email);
            if (student != null && VerifyPassword(student, login.Password))
            {
                return (GenerateToken(student.Id, "Student"), "Student", student.MustChangePassword);
            }

            Owner owner = await _ownerRepo.GetByEmail(login.Email);
            if (owner != null && VerifyPassword(owner, login.Password))
            {
                return (GenerateToken(owner.Id, "Owner"), "Owner", false);
            }

            return null;
        }

        public string GeneratePassword()
        {
            return RandomNumberGenerator.GetString(
                "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",
                10
            );
        }

        public string HashPassword(string password)
        {
            var hasher = new PasswordHasher<Student>();

            return hasher.HashPassword(null!, password);
        }

        public bool VerifyPassword(Student student, string password)
        {
            var hasher = new PasswordHasher<Student>();

            var result = hasher.VerifyHashedPassword(
                student,
                student.PasswordHash,
                password
            );

            return result != PasswordVerificationResult.Failed;
        }

        public bool VerifyPassword(Owner owner, string password)
        {
            var hasher = new PasswordHasher<Owner>();

            var result = hasher.VerifyHashedPassword(
                owner,
                owner.PasswordHash,
                password
            );

            return result != PasswordVerificationResult.Failed;
        }

        public string GenerateToken(int userId, string role)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Role, role)
            };

            var jwtKey = _config["JWT_KEY"];

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey));

            var credentials = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
