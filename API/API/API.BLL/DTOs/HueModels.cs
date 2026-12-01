using System.Globalization;
using System.Text.Json.Serialization;

namespace API.API.BLL.DTOs
{
    public class HueTemperatureAnswer
    {
        public List<HueTemperatureItem> Data { get; set; }  
    }

    public class HueTemperatureItem
    {
        public HueReference Owner { get; set; }
        public HueTemperature Temperature { get; set;  }

    }
    public class HueReference { public string Rid { get; set; } }

    public class HueTemperature
    {
        [JsonPropertyName("temperature_report")]
        public HueTemperatureReport TemperatureReport { get; set; }
    }

    public class HueTemperatureReport
    {
        public double Temperature { get; set; }
    }

    public class HueDeviceAnswer
    {
        public List<HueDeviceItem> Data { get; set; }
    }

    public class HueDeviceItem
    {
        public string  Id { get; set; }
        public HueMetadata Metadata { get; set; }
    }

    public class HueMetadata
    {
        public string Name { get; set; }
    }
}
