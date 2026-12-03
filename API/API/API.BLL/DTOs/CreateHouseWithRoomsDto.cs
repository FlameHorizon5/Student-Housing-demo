namespace API.API.BLL.DTOs
{
    // Everything an owner fills in to add a house: its address, size, rent and number of rooms
    public class CreateHouseWithRoomsDto
    {
        public string City { get; set; }
        public string Street { get; set; }
        public int HouseNumber { get; set; }
        public int? PostCode { get; set; }
        public int TotalSquareMeter { get; set; }
        public int PricePerRoom { get; set; }
        public int Rooms { get; set; }
    }
}
