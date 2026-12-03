using API.API.BLL.DTOs;
using API.API.BLL.Interfaces;
using API.API.DAL.Repositories;
using API.Repository.Models;
using AutoMapper;


namespace API.API.BLL.Services
{
    public class HouseService : IHouseService
    {
        private readonly HouseRepository _repo;
        private readonly IMapper _mapper;
        private readonly LocationRepository _locationRepo;
        private readonly RoomRepository _roomRepo;

        public HouseService(HouseRepository repo, IMapper mapper, LocationRepository locationRepo, RoomRepository roomRepo)
        {
            _repo = repo;
            _mapper = mapper;
            _locationRepo = locationRepo;
            _roomRepo = roomRepo;
        }

        public async Task Create(CreateHouseDto house)
        {
            House createable = _mapper.Map<House>(house);
            await _repo.Create(createable);
        }

        // Creates the address, the house and its rooms (numbered 1..Rooms, all free)
        public async Task<int> CreateWithRooms(CreateHouseWithRoomsDto house)
        {
            Location location = new Location
            {
                County = "Netherlands",
                City = house.City,
                Street = house.Street,
                HouseNumber = house.HouseNumber,
                PostCode = house.PostCode
            };
            await _locationRepo.Create(location);

            House createable = new House
            {
                LocationId = location.Id,
                RoomsAvailable = house.Rooms,
                TotalSquareMeter = house.TotalSquareMeter,
                PricePerRoom = house.PricePerRoom
            };
            await _repo.Create(createable);

            for (int number = 1; number <= house.Rooms; number++)
            {
                await _roomRepo.Create(new Room { HouseId = createable.Id, Roomnumber = number, Available = true });
            }

            return createable.Id;
        }

        public async Task CreateWithId(House hosue)
        {
            await _repo.Create(hosue);
        }

        public async Task Delete(int id)
        {
            await _repo.Delete(id);
        }

        public async Task<List<House>> GetAll()
        {
            return await _repo.GetAll();
        }

        public async Task<House> GetById(int id)
        {
            return await _repo.GetById(id);
        }

        public async Task Update(GetHouseDto house)
        {
            House updateable = _mapper.Map<House>(house);
            await _repo.Update(updateable);
        }
    }
}
