using System.Text.Json.Serialization;

namespace MovieApp.Models;

public class ShowTime
{
    public int Id { get; set; }

    public int MovieId { get; set; }

    public DateOnly Date { get; set; }

    public TimeOnly Time { get; set; }

    public decimal Price { get; set; }

    [JsonIgnore]
    public Movie? Movie { get; set; }
}
