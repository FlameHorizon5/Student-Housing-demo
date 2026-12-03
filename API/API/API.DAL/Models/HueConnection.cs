using API.Repository.Models;
using System.ComponentModel.DataAnnotations.Schema;

namespace API.API.DAL.Models
{
    public class HueConnection
    {
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id {  get; set; }
        public int HouseId {  get; set; }
        public House HouseNav { get; set; }
        public string AccessToken { get; set; }
        public string RefreshToken { get; set; }
        public DateTime ExpiresAt { get; set; }
        public string AppKey { get; set; }
    }
}
