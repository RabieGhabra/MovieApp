using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using MovieApp.Data;
using MovieApp.Models;

namespace MovieApp.Services;

public class ShowTimeScheduleService
{
    private readonly MovieDbContext _context;

    public ShowTimeScheduleService(MovieDbContext context)
    {
        _context = context;
    }

    public async Task EnsureUpcomingShowTimesAsync(
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.Now;
        var today = DateOnly.FromDateTime(now);
        var currentTime = TimeOnly.FromDateTime(now);
        var lastDay = today.AddDays(6);

        // Delete expired showtimes only after 90 minutes
        // have passed from their starting time.
        // Showtimes with bookings are never deleted.

        var cutoff = now.AddMinutes(-90);

        var cutoffDate = DateOnly.FromDateTime(cutoff);
        var cutoffTime = TimeOnly.FromDateTime(cutoff);

        var expiredShowTimes = await _context.ShowTimes
            .Where(showTime =>
                showTime.Date < cutoffDate ||
                (
                    showTime.Date == cutoffDate &&
                    showTime.Time <= cutoffTime
                ))
            .Where(showTime =>
                !_context.Bookings.Any(booking =>
                    booking.ShowTimeId == showTime.Id))
            .ToListAsync(cancellationToken);

        _context.ShowTimes.RemoveRange(expiredShowTimes);

        // Load all movies and their showtimes.
        // We keep expired showtimes in the loaded collections
        // until after generating templates, so their time and
        // price can still be reused for future schedules.

        var movies = await _context.Movies
            .Include(movie => movie.ShowTimes)
            .OrderBy(movie => movie.Id)
            .ToListAsync(cancellationToken);

        // Track all occupied future date/time slots across all movies.
        var occupiedSlots = movies
            .SelectMany(movie => movie.ShowTimes)
            .Where(showTime =>
                showTime.Date >= today &&
                showTime.Date <= lastDay &&
                (
                    showTime.Date > today ||
                    showTime.Time > currentTime
                ))
            .Select(showTime => (showTime.Date, showTime.Time))
            .ToHashSet();

        foreach (var movie in movies)
        {
            var templates = movie.ShowTimes
                .Where(showTime =>
                    showTime.Time >= new TimeOnly(12, 0) &&
                    showTime.Time <= new TimeOnly(22, 0))
                .Select(showTime => new
                {
                    showTime.Time,
                    showTime.Price
                })
                .Distinct()
                .ToList();

            if (templates.Count == 0)
                continue;

            var upcomingShowtimes = movie.ShowTimes
                .Where(showTime =>
                    showTime.Date >= today &&
                    showTime.Date <= lastDay &&
                    (
                        showTime.Date > today ||
                        showTime.Time > currentTime
                    ))
                .ToList();

            var weekStart = today.AddDays(
                -(((int)today.DayOfWeek + 6) % 7));

            var seed = unchecked(
                movie.Id * 397 ^ weekStart.DayNumber);

            var targetCount = 1 + (int)((uint)seed % 3);

            var missingCount =
                targetCount - upcomingShowtimes.Count;

            if (missingCount <= 0)
                continue;

            var existingMovieSlots = movie.ShowTimes
                .Select(showTime =>
                    (showTime.Date, showTime.Time))
                .ToHashSet();

            var occupiedDays = upcomingShowtimes
                .Select(showTime => showTime.Date)
                .ToHashSet();

            var candidates =
                new List<(DateOnly Date, TimeOnly Time, decimal Price)>();

            for (var day = 0; day < 7; day++)
            {
                var date = today.AddDays(day);

                foreach (var template in templates)
                {
                    if (date == today &&
                        template.Time <= currentTime)
                    {
                        continue;
                    }

                    if (existingMovieSlots.Contains(
                        (date, template.Time)))
                    {
                        continue;
                    }

                    if (occupiedSlots.Contains(
                        (date, template.Time)))
                    {
                        continue;
                    }

                    candidates.Add((
                        date,
                        template.Time,
                        template.Price
                    ));
                }
            }

            var random = new Random(seed);

            candidates = candidates
                .OrderBy(_ => random.Next())
                .ToList();

            var addedCount = 0;

            // First prefer days without an existing screening.
            foreach (var candidate in candidates)
            {
                if (addedCount >= missingCount)
                    break;

                if (occupiedDays.Contains(candidate.Date))
                    continue;

                movie.ShowTimes.Add(new ShowTime
                {
                    MovieId = movie.Id,
                    Date = candidate.Date,
                    Time = candidate.Time,
                    Price = candidate.Price
                });

                occupiedSlots.Add((
                    candidate.Date,
                    candidate.Time
                ));

                existingMovieSlots.Add((
                    candidate.Date,
                    candidate.Time
                ));

                occupiedDays.Add(candidate.Date);
                addedCount++;
            }

            // If needed, use another available time on an occupied day.
            if (addedCount < missingCount)
            {
                foreach (var candidate in candidates)
                {
                    if (addedCount >= missingCount)
                        break;

                    if (occupiedSlots.Contains((
                        candidate.Date,
                        candidate.Time)))
                    {
                        continue;
                    }

                    movie.ShowTimes.Add(new ShowTime
                    {
                        MovieId = movie.Id,
                        Date = candidate.Date,
                        Time = candidate.Time,
                        Price = candidate.Price
                    });

                    occupiedSlots.Add((
                        candidate.Date,
                        candidate.Time
                    ));

                    existingMovieSlots.Add((
                        candidate.Date,
                        candidate.Time
                    ));

                    addedCount++;
                }
            }
        }

        // Save both deleted expired showtimes and newly generated showtimes.
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public class ShowTimeScheduleHostedService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ShowTimeScheduleHostedService> _logger;

    public ShowTimeScheduleHostedService(
        IServiceScopeFactory scopeFactory,
        ILogger<ShowTimeScheduleHostedService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();

                var scheduleService = scope.ServiceProvider
                    .GetRequiredService<ShowTimeScheduleService>();

                await scheduleService.EnsureUpcomingShowTimesAsync(
                    stoppingToken);

                _logger.LogInformation(
                    "Showtime schedule check and expired showtime cleanup completed successfully.");
            }
            catch (OperationCanceledException)
                when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "An error occurred while generating upcoming showtimes or cleaning expired showtimes.");
            }

            try
            {
                await Task.Delay(
                    TimeSpan.FromHours(24),
                    stoppingToken);
            }
            catch (OperationCanceledException)
                when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
        }
    }
}
