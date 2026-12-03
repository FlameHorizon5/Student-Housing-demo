using API.API.DAL.Models;

namespace API.API.DAL.Interfaces
{
    public interface IOwner
    {
        public Task Create(Owner owner);
        public Task<Owner> GetByEmail(string email);
        public Task<Owner> GetById(int id);
    }
}
