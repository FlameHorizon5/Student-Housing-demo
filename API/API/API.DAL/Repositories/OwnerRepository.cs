using API.API.DAL.Interfaces;
using API.API.DAL.Models;
using API.Repository;
using Microsoft.EntityFrameworkCore;

namespace API.API.DAL.Repositories
{
    public class OwnerRepository : IOwner
    {
        private readonly HousingDbContext _housingDbContext;

        public OwnerRepository(HousingDbContext housingDbContext)
        {
            _housingDbContext = housingDbContext;
        }

        public async Task Create(Owner owner)
        {
            _housingDbContext.Owners.Add(owner);
            await _housingDbContext.SaveChangesAsync();
        }

        public async Task<Owner> GetByEmail(string email)
        {
            return await _housingDbContext.Owners.FirstOrDefaultAsync(o => o.Email == email);
        }

        public async Task<Owner> GetById(int id)
        {
            return await _housingDbContext.Owners.FindAsync(id);
        }
    }
}
