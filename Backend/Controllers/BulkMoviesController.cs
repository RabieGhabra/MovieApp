using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieApp.Data;
using MovieApp.Models;
using System.Globalization;
using System.Text;

namespace MovieApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BulkMoviesController : ControllerBase
{
    private readonly MovieDbContext _context;

    public BulkMoviesController(MovieDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> ImportCsv(
        [FromForm] IFormFile? file,
        CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
            return BadRequest("Please upload a CSV file.");

        if (!Path.GetExtension(file.FileName)
            .Equals(".csv", StringComparison.OrdinalIgnoreCase))
            return BadRequest("Only CSV files are allowed.");

        if (file.Length > 5 * 1024 * 1024)
            return BadRequest("The CSV file must not exceed 5 MB.");

        try
        {
            using var stream = file.OpenReadStream();
            using var reader = new StreamReader(
                stream,
                Encoding.UTF8,
                detectEncodingFromByteOrderMarks: true);

            var headerLine = await reader.ReadLineAsync(cancellationToken);

            if (headerLine == null)
                return BadRequest("The CSV file is empty.");

            var headers = ParseCsvLine(headerLine)
                .Select(h => h.Trim())
                .ToList();

            int IndexOf(string name) =>
                headers.FindIndex(h =>
                    h.Equals(name, StringComparison.OrdinalIgnoreCase));

            var titleIndex = IndexOf("Title");
            var descriptionIndex = IndexOf("Description");
            var genreIndex = IndexOf("Genre");
            var yearIndex = IndexOf("ReleaseYear");
            var dateIndex = IndexOf("ShowDate");
            var timeIndex = IndexOf("ShowTime");
            var priceIndex = IndexOf("Price");

            if (titleIndex < 0 || genreIndex < 0 || yearIndex < 0 ||
                dateIndex < 0 || timeIndex < 0 || priceIndex < 0)
            {
                return BadRequest(
                    "CSV headers must include Title, Genre, ReleaseYear, ShowDate, ShowTime, and Price. Description is optional.");
            }

            var requiredIndexes = new[]
            {
                titleIndex, genreIndex, yearIndex,
                dateIndex, timeIndex, priceIndex
            };

            var moviesInFile = new Dictionary<string, Movie>(
                StringComparer.OrdinalIgnoreCase);

            var showTimeKeys = new HashSet<string>(
                StringComparer.OrdinalIgnoreCase);

            var lineNumber = 1;
            var totalRows = 0;
            string? line;

            while ((line = await reader.ReadLineAsync(cancellationToken)) != null)
            {
                lineNumber++;

                if (string.IsNullOrWhiteSpace(line))
                    continue;

                totalRows++;

                if (totalRows > 2000)
                    return BadRequest("Maximum 2000 CSV rows per upload.");

                var fields = ParseCsvLine(line);

                if (requiredIndexes.Any(i => i >= fields.Count) ||
                    (descriptionIndex >= 0 && descriptionIndex >= fields.Count))
                {
                    return BadRequest($"Invalid CSV data on line {lineNumber}.");
                }

                string title = fields[titleIndex].Trim();
                string genre = fields[genreIndex].Trim();
                string description = descriptionIndex >= 0
                    ? fields[descriptionIndex].Trim()
                    : "";

                if (title.Length == 0 || genre.Length == 0)
                    return BadRequest($"Title and Genre are required on line {lineNumber}.");

                if (!int.TryParse(
                    fields[yearIndex].Trim(),
                    NumberStyles.Integer,
                    CultureInfo.InvariantCulture,
                    out var releaseYear) ||
                    releaseYear < 1888 ||
                    releaseYear > DateTime.UtcNow.Year + 5)
                {
                    return BadRequest($"Invalid ReleaseYear on line {lineNumber}.");
                }

                if (!DateOnly.TryParseExact(
                    fields[dateIndex].Trim(),
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var showDate))
                {
                    return BadRequest(
                        $"Invalid ShowDate on line {lineNumber}. Use yyyy-MM-dd.");
                }

                if (!TimeOnly.TryParseExact(
                    fields[timeIndex].Trim(),
                    new[] { "HH:mm", "H:mm", "HH:mm:ss" },
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var showTime))
                {
                    return BadRequest(
                        $"Invalid ShowTime on line {lineNumber}. Use HH:mm.");
                }

                if (!decimal.TryParse(
                    fields[priceIndex].Trim(),
                    NumberStyles.Number,
                    CultureInfo.InvariantCulture,
                    out var price) || price < 0)
                {
                    return BadRequest($"Invalid Price on line {lineNumber}.");
                }

                var movieKey = $"{title.Trim().ToUpperInvariant()}|{releaseYear}";

                if (!moviesInFile.TryGetValue(movieKey, out var movie))
                {
                    movie = new Movie
                    {
                        Title = title,
                        Description = description,
                        Genre = genre,
                        ReleaseYear = releaseYear
                    };

                    moviesInFile[movieKey] = movie;
                }

                var showTimeKey =
                    $"{movieKey}|{showDate:yyyy-MM-dd}|{showTime:HH:mm}";

                if (!showTimeKeys.Add(showTimeKey))
                    continue;

                movie.ShowTimes.Add(new ShowTime
                {
                    Date = showDate,
                    Time = showTime,
                    Price = price
                });
            }

            if (totalRows == 0)
                return BadRequest("The CSV file contains no movies.");

            var existingMovies = await _context.Movies
                .Include(m => m.ShowTimes)
                .ToListAsync(cancellationToken);

            var existingMovieLookup = existingMovies
                .GroupBy(m =>
                    $"{m.Title.Trim().ToUpperInvariant()}|{m.ReleaseYear}")
                .ToDictionary(g => g.Key, g => g.First());

            var addedMovies = 0;
            var addedShowTimes = 0;
            var skippedShowTimes = 0;

            foreach (var entry in moviesInFile)
            {
                var movieKey = entry.Key;
                var incomingMovie = entry.Value;

                if (!existingMovieLookup.TryGetValue(
                    movieKey, out var existingMovie))
                {
                    _context.Movies.Add(incomingMovie);
                    existingMovieLookup[movieKey] = incomingMovie;
                    addedMovies++;

                    addedShowTimes += incomingMovie.ShowTimes.Count;
                    continue;
                }

                foreach (var incomingShowTime in incomingMovie.ShowTimes)
                {
                    var duplicate = existingMovie.ShowTimes.Any(existing =>
                        existing.Date == incomingShowTime.Date &&
                        existing.Time == incomingShowTime.Time);

                    if (duplicate)
                    {
                        skippedShowTimes++;
                        continue;
                    }

                    existingMovie.ShowTimes.Add(incomingShowTime);
                    addedShowTimes++;
                }
            }

            await _context.SaveChangesAsync(cancellationToken);

            return Ok(new
            {
                message = "CSV import completed.",
                newMoviesAdded = addedMovies,
                showTimesAdded = addedShowTimes,
                duplicateShowTimesSkipped = skippedShowTimes,
                uniqueMoviesInFile = moviesInFile.Count
            });
        }
        catch (DbUpdateException)
        {
            return StatusCode(
                StatusCodes.Status500InternalServerError,
                "Database error while importing movies.");
        }
        catch (IOException)
        {
            return BadRequest("Could not read the uploaded CSV file.");
        }
    }

    private static List<string> ParseCsvLine(string line)
    {
        var fields = new List<string>();
        var value = new StringBuilder();
        var inQuotes = false;

        for (var i = 0; i < line.Length; i++)
        {
            var character = line[i];

            if (character == '"')
            {
                if (inQuotes && i + 1 < line.Length &&
                    line[i + 1] == '"')
                {
                    value.Append('"');
                    i++;
                }
                else
                {
                    inQuotes = !inQuotes;
                }
            }
            else if (character == ',' && !inQuotes)
            {
                fields.Add(value.ToString());
                value.Clear();
            }
            else
            {
                value.Append(character);
            }
        }

        fields.Add(value.ToString());
        return fields;
    }
}
