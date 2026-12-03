using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieApp.Data;
using MovieApp.Models;
using System.Text.RegularExpressions;

namespace MovieApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MoviesController : ControllerBase
{
    private readonly MovieDbContext _context;

    public MoviesController(MovieDbContext context)
    {
        _context = context;
    }

    // Get all movies with pagination and their show times

    [HttpGet]
    public async Task<ActionResult> GetMovies(
        int pageNumber = 1,
        int pageSize = 5)
    {
        if (pageNumber < 1 || pageSize < 1)
        {
            return BadRequest("Page number and page size must be greater than 0.");
        }

        var now = DateTime.Now;
        var today = DateOnly.FromDateTime(now);
        var currentTime = TimeOnly.FromDateTime(now);
        var lastDay = today.AddDays(6);

        var totalCount = await _context.Movies.CountAsync();

        var totalPages = (int)Math.Ceiling(
            totalCount / (double)pageSize
        );

        var movies = await _context.Movies
            .AsNoTracking()
            .OrderBy(movie => movie.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Include(movie => movie.ShowTimes
                .Where(showTime =>
                    showTime.Date >= today &&
                    showTime.Date <= lastDay &&
                    (
                        showTime.Date > today ||
                        showTime.Time > currentTime
                    ))
                .OrderBy(showTime => showTime.Date)
                .ThenBy(showTime => showTime.Time))
            .ToListAsync();

        return Ok(new
        {
            pageNumber,
            pageSize,
            totalCount,
            totalPages,
            movies
        });
    }


    // Get a movie by ID
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Movie>> GetMovie(int id)
    {
        var movie = await _context.Movies
            .Include(movie => movie.ShowTimes)
            .FirstOrDefaultAsync(movie => movie.Id == id);

        if (movie == null)
        {
            return NotFound();
        }

        return Ok(movie);
    }

    // Get a movie by Title
    [HttpGet]
    [Route("GetByTitle")]
    public async Task<ActionResult<Movie>> GetMovieByTitle(string title)
    {
        var movie = await _context.Movies
            .Include(movie => movie.ShowTimes)
            .FirstOrDefaultAsync(movie => movie.Title == title);

        if (movie == null)
        {
            return NotFound();
        }

        return Ok(movie);
    }

    // Get a movie by Slug
    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<Movie>> GetMovieBySlug(string slug)
    {
        var movies = await _context.Movies
            .AsNoTracking()
            .Select(movie => new { movie.Id, movie.Title })
            .ToListAsync();

        var matchedMovie = movies.FirstOrDefault(movie =>
            Regex.Replace(
                movie.Title.ToLower().Trim(),
                @"[^a-z0-9]+",
                "-"
            ).Trim('-') == slug
        );

        if (matchedMovie == null)
        {
            return NotFound();
        }

        var movieDetails = await _context.Movies
            .Include(movie => movie.ShowTimes)
            .FirstOrDefaultAsync(movie => movie.Id == matchedMovie.Id);

        return Ok(movieDetails);
    }

    // Get movies by show date (today and the next 7 days)
    [HttpGet("by-date")]
    public async Task<ActionResult<IEnumerable<Movie>>> GetMoviesByDate(
        DateOnly? date)
    {
        if (date == null)
        {
            return BadRequest("Please provide a date.");
        }

        var today = DateOnly.FromDateTime(DateTime.Now);
        var currentTime = TimeOnly.FromDateTime(DateTime.Now);

        var lastAllowedDate = today.AddDays(7);

        if (date < today || date > lastAllowedDate)
        {
            return BadRequest(
                $"Date must be between {today} and {lastAllowedDate}.");
        }

        var movies = await _context.Movies
            .Where(movie => movie.ShowTimes.Any(showTime =>
                showTime.Date == date.Value &&
                (date.Value != today || showTime.Time > currentTime)))
            .Include(movie => movie.ShowTimes.Where(showTime =>
                showTime.Date == date.Value &&
                (date.Value != today || showTime.Time > currentTime)))
            .ToListAsync();

        return Ok(movies);
    }

    // Create a movie with show times
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Movie>> CreateMovie(Movie movie)
    {
        foreach (var showTime in movie.ShowTimes)
        {
            showTime.Id = 0;
            showTime.MovieId = 0;
            showTime.Movie = null;
        }

        _context.Movies.Add(movie);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetMovie),
            new { id = movie.Id },
            movie
        );
    }

    // Update a movie and its show times
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateMovie(
        int id,
        Movie updatedMovie)
    {
        if (id != updatedMovie.Id)
        {
            return BadRequest(
                "The ID in the URL must match the movie ID.");
        }

        var movie = await _context.Movies
            .Include(movie => movie.ShowTimes)
            .FirstOrDefaultAsync(movie => movie.Id == id);

        if (movie == null)
        {
            return NotFound();
        }

        var existingShowTimeIds = movie.ShowTimes
            .Select(showTime => showTime.Id)
            .ToList();

        // Validate submitted show time IDs
        var submittedIds = updatedMovie.ShowTimes
            .Where(showTime => showTime.Id != 0)
            .Select(showTime => showTime.Id)
            .ToList();

        if (submittedIds.Count != submittedIds.Distinct().Count() ||
            submittedIds.Any(showTimeId =>
                !existingShowTimeIds.Contains(showTimeId)))
        {
            return BadRequest("Invalid or duplicate show time IDs.");
        }

        // Find existing show times that have bookings
        var bookedShowTimeIds = await _context.Bookings
            .Where(booking =>
                existingShowTimeIds.Contains(booking.ShowTimeId))
            .Select(booking => booking.ShowTimeId)
            .Distinct()
            .ToListAsync();

        // Update movie information
        movie.Title = updatedMovie.Title;
        movie.Description = updatedMovie.Description;
        movie.Genre = updatedMovie.Genre;
        movie.ReleaseYear = updatedMovie.ReleaseYear;

        // Update, remove, or preserve existing show times
        foreach (var showTime in movie.ShowTimes.ToList())
        {
            var updatedShowTime = updatedMovie.ShowTimes
                .FirstOrDefault(item => item.Id == showTime.Id);

            if (bookedShowTimeIds.Contains(showTime.Id))
            {
                // A booked show time cannot be removed or changed
                if (updatedShowTime == null ||
                    updatedShowTime.Date != showTime.Date ||
                    updatedShowTime.Time != showTime.Time ||
                    updatedShowTime.Price != showTime.Price)
                {
                    return Conflict(
                        "A show time with existing bookings cannot be changed or removed.");
                }

                continue;
            }

            if (updatedShowTime == null)
            {
                // Remove show times without bookings
                _context.ShowTimes.Remove(showTime);
            }
            else
            {
                // Update show times without bookings
                showTime.Date = updatedShowTime.Date;
                showTime.Time = updatedShowTime.Time;
                showTime.Price = updatedShowTime.Price;
            }
        }

        // Add new show times
        foreach (var showTime in updatedMovie.ShowTimes
            .Where(showTime => showTime.Id == 0))
        {
            movie.ShowTimes.Add(new ShowTime
            {
                Date = showTime.Date,
                Time = showTime.Time,
                Price = showTime.Price
            });
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // Delete a movie and its show times
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMovie(int id)
    {
        var movie = await _context.Movies
            .FirstOrDefaultAsync(movie => movie.Id == id);

        if (movie == null)
        {
            return NotFound();
        }

        // Prevent deleting a movie that has bookings
        var hasBookings = await _context.Bookings
            .AnyAsync(booking =>
                _context.ShowTimes.Any(showTime =>
                    showTime.Id == booking.ShowTimeId &&
                    showTime.MovieId == id));

        if (hasBookings)
        {
            return Conflict(
                "This movie cannot be deleted because it has existing bookings.");
        }

        _context.Movies.Remove(movie);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
