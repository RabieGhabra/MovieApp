namespace MovieApp.Models;

public class Movie
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string? Genre { get; set; }

    public int ReleaseYear { get; set; }

    public List<ShowTime> ShowTimes { get; set; } = new();
}
