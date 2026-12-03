using Microsoft.EntityFrameworkCore;
using MovieApp.Models;

namespace MovieApp.Data;

public class MovieDbContext : DbContext
{
    public MovieDbContext(DbContextOptions<MovieDbContext> options)
        : base(options)
    {
    }

    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<User> Users => Set<User>();
    public DbSet<ShowTime> ShowTimes => Set<ShowTime>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ShowTime configuration
        modelBuilder.Entity<ShowTime>()
            .Property(showTime => showTime.Price)
            .HasPrecision(10, 2);

        modelBuilder.Entity<ShowTime>()
            .Property(showTime => showTime.Date)
            .HasColumnType("date");

        modelBuilder.Entity<ShowTime>()
            .Property(showTime => showTime.Time)
            .HasColumnType("time(0)");

        // Prevent duplicate showtimes for the same movie
        modelBuilder.Entity<ShowTime>()
            .HasIndex(showTime => new
            {
                showTime.MovieId,
                showTime.Date,
                showTime.Time
            })
            .IsUnique();

        // Booking configuration
        modelBuilder.Entity<Booking>()
            .Property(booking => booking.TotalPrice)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Booking>()
            .Property(booking => booking.BookingDate)
            .HasColumnType("datetime2(0)");

        // One booking per user for each showtime
        modelBuilder.Entity<Booking>()
            .HasIndex(booking => new
            {
                booking.UserId,
                booking.ShowTimeId
            })
            .IsUnique()
            .HasFilter("[UserId] IS NOT NULL");

        // Booking - User relationship
        modelBuilder.Entity<Booking>()
            .HasOne(booking => booking.User)
            .WithMany()
            .HasForeignKey(booking => booking.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        // Unique user email
        modelBuilder.Entity<User>()
            .HasIndex(user => user.Email)
            .IsUnique();
    }
}
