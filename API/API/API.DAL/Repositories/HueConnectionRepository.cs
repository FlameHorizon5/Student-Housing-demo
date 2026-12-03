using API.API.DAL.Models;
using API.Repository;
using API.Repository.Models;
using Microsoft.EntityFrameworkCore;

namespace API.API.DAL.Repositories
{
    public class HueConnectionRepository
    {
        private readonly HousingDbContext _housingDbContext;
        public HueConnectionRepository(HousingDbContext housingDbContext)
        {
            _housingDbContext = housingDbContext;
        }
        public async Task<HueConnection?> GetConnectionHouseIdAsync(HueConnection hueConnection)
        {
            return await _housingDbContext.HueConnections.FirstOrDefaultAsync(h => h.HouseId == hueConnection.HouseId);
        }

        public async Task SaveConnectionAsync(HueConnection hueConnection)
        {
            var existing = await GetConnectionHouseIdAsync(hueConnection);

            if (existing == null)
                _housingDbContext.HueConnections.Add(hueConnection);
            else
            {
                existing.AccessToken = hueConnection.AccessToken;
                existing.RefreshToken = hueConnection.RefreshToken;
                existing.ExpiresAt = hueConnection.ExpiresAt;
                existing.AppKey = hueConnection.AppKey;
            }
            await _housingDbContext.SaveChangesAsync();
        }
    }
}
