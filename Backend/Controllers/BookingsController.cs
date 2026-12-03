using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using MovieApp.Data;
using MovieApp.Models;
using MovieApp.DTOs;
using System.Security.Claims;

namespace MovieApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private const int MaxTickets = 10;

    private readonly MovieDbContext _context;

    public BookingsController(MovieDbContext context)
    {
        _context = context;
    }

    // Create a new booking
    [HttpPost]
    public async Task<ActionResult> CreateBooking(
        CreateBookingRequest request)
    {
        // Get the authenticated user's ID from the JWT token
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out var userId))
        {
            return Unauthorized("Invalid user.");
        }

        // Find the current user
        var user = await _context.Users.FindAsync(userId);

        if (user == null)
        {
            return Unauthorized("User not found.");
        }

        // Check if the user has completed their profile
        if (string.IsNullOrWhiteSpace(user.FullName) ||
            string.IsNullOrWhiteSpace(user.PhoneNumber))
        {
            return BadRequest(
                "Please complete your profile before booking.");
        }

        var customerName = user.FullName.Trim();
        var phoneNumber = user.PhoneNumber.Trim();

        // Validate ticket count
        if (request.NumberOfTickets < 1 ||
            request.NumberOfTickets > MaxTickets)
        {
            return BadRequest(
                $"Number of tickets must be between 1 and {MaxTickets}.");
        }

        // Find the requested show time
        var showTime = await _context.ShowTimes
            .Include(showTime => showTime.Movie)
            .FirstOrDefaultAsync(showTime =>
                showTime.Id == request.ShowTimeId);

        if (showTime == null)
        {
            return NotFound("Show time not found.");
        }

        // Check if the show time has already passed
        var now = DateTime.Now;
        var today = DateOnly.FromDateTime(now);
        var currentTime = TimeOnly.FromDateTime(now);

        if (showTime.Date < today ||
            (showTime.Date == today &&
             showTime.Time <= currentTime))
        {
            return BadRequest(
                "This show time has already passed.");
        }

        // Find an existing booking for this user and show time
        var existingBooking = await _context.Bookings
            .FirstOrDefaultAsync(booking =>
                booking.UserId == userId &&
                booking.ShowTimeId == showTime.Id);

        if (existingBooking != null)
        {
            return ExistingBookingConflict(
                existingBooking,
                phoneNumber);
        }

        // Calculate total price
        var totalPrice =
            showTime.Price * request.NumberOfTickets;

        // Create a new booking linked to the current user
        var booking = new Booking
        {
            UserId = userId,
            ShowTimeId = showTime.Id,
            CustomerName = customerName,
            PhoneNumber = phoneNumber,
            NumberOfTickets = request.NumberOfTickets,
            TotalPrice = totalPrice,
            BookingDate = DateTime.Now
        };

        _context.Bookings.Add(booking);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            // Handle duplicate bookings created at the same time
            if (ex.GetBaseException() is not SqlException sqlException ||
                (sqlException.Number != 2601 &&
                 sqlException.Number != 2627))
            {
                throw;
            }

            // Retrieve the booking created by the other request
            var conflictingBooking = await _context.Bookings
                .AsNoTracking()
                .FirstOrDefaultAsync(booking =>
                    booking.UserId == userId &&
                    booking.ShowTimeId == showTime.Id);

            if (conflictingBooking == null)
            {
                throw;
            }

            return ExistingBookingConflict(
                conflictingBooking,
                phoneNumber);
        }

        return Ok(new
        {
            message = "Booking successful!",
            booking.Id,
            booking.UserId,
            booking.CustomerName,
            booking.PhoneNumber,
            booking.NumberOfTickets,
            booking.TotalPrice,
            BookingDate = booking.BookingDate.ToString(
                "yyyy-MM-dd hh:mm tt"),
            MovieTitle = showTime.Movie?.Title,
            ShowDate = showTime.Date,
            ShowTime = showTime.Time
        });
    }

    // Get all bookings for the current user
    [HttpGet("my-bookings")]
    public async Task<IActionResult> GetMyBookings()
    {
        // Get the current user's ID from the JWT token
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out var userId))
        {
            return Unauthorized("Invalid user.");
        }

        // Get only the current user's bookings
        var bookings = await _context.Bookings
            .AsNoTracking()
            .Where(booking => booking.UserId == userId)
            .Include(booking => booking.ShowTime)
                .ThenInclude(showTime => showTime!.Movie)
            .OrderByDescending(booking => booking.BookingDate)
            .Select(booking => new
            {
                bookingId = booking.Id,
                customerName = booking.CustomerName,
                numberOfTickets = booking.NumberOfTickets,
                totalPrice = booking.TotalPrice,
                bookingDate = booking.BookingDate.ToString(
                    "yyyy-MM-dd hh:mm tt"),
                movieTitle = booking.ShowTime!.Movie!.Title,
                showDate = booking.ShowTime.Date,
                showTime = booking.ShowTime.Time.ToString(
                    "hh:mm tt")
            })
            .ToListAsync();

        return Ok(bookings);
    }

    // Return information about an existing booking
    private ConflictObjectResult ExistingBookingConflict(
        Booking existingBooking,
        string phoneNumber)
    {
        var samePhone =
            existingBooking.PhoneNumber == phoneNumber;

        return Conflict(new
        {
            code = samePhone
                ? "EXISTING_BOOKING_SAME_PHONE"
                : "EXISTING_BOOKING_DIFFERENT_PHONE",

            message = samePhone
                ? "You already have a booking for this show time. Do you want to add more tickets?"
                : "You already have a booking for this show time using another phone number. Do you want to add more tickets?",

            bookingId = existingBooking.Id,
            customerName = existingBooking.CustomerName,
            existingPhoneNumber = MaskPhoneNumber(
                existingBooking.PhoneNumber),
            existingBooking.NumberOfTickets,
            existingBooking.TotalPrice,
            samePhone
        });
    }

    // Add more tickets to an existing booking
    [HttpPost("{id:int}/add-tickets")]
    public async Task<ActionResult> AddTickets(
        int id,
        AddTicketsRequest request)
    {
        // Get the authenticated user's ID
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out var userId))
        {
            return Unauthorized("Invalid user.");
        }

        if (request.NumberOfTickets < 1)
        {
            return BadRequest(
                "Number of additional tickets must be at least 1.");
        }

        // Find the booking only if it belongs to the current user
        var booking = await _context.Bookings
            .Include(booking => booking.ShowTime)
                .ThenInclude(showTime => showTime!.Movie)
            .FirstOrDefaultAsync(booking =>
                booking.Id == id &&
                booking.UserId == userId);

        if (booking == null)
        {
            return NotFound("Booking not found.");
        }

        var showTime = booking.ShowTime;

        if (showTime == null)
        {
            return NotFound("Show time not found.");
        }

        // Check if the show time has already passed
        var now = DateTime.Now;
        var today = DateOnly.FromDateTime(now);
        var currentTime = TimeOnly.FromDateTime(now);

        if (showTime.Date < today ||
            (showTime.Date == today &&
             showTime.Time <= currentTime))
        {
            return BadRequest(
                "This show time has already passed.");
        }

        // Check the total number of tickets
        var newTotalTickets =
            booking.NumberOfTickets + request.NumberOfTickets;

        if (newTotalTickets > MaxTickets)
        {
            var remainingTickets = Math.Max(
                0,
                MaxTickets - booking.NumberOfTickets);

            return BadRequest(new
            {
                message = $"You can only add {remainingTickets} more tickets. The maximum is {MaxTickets} tickets per booking.",
                existingTickets = booking.NumberOfTickets,
                requestedTickets = request.NumberOfTickets,
                maximumTickets = MaxTickets,
                remainingTickets
            });
        }

        // Add the additional tickets
        booking.NumberOfTickets = newTotalTickets;

        // Recalculate the total price
        booking.TotalPrice =
            showTime.Price * booking.NumberOfTickets;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Tickets added successfully!",
            booking.Id,
            booking.CustomerName,
            PhoneNumber = MaskPhoneNumber(
                booking.PhoneNumber),
            booking.NumberOfTickets,
            AdditionalTickets = request.NumberOfTickets,
            booking.TotalPrice,
            BookingDate = booking.BookingDate.ToString(
                "yyyy-MM-dd hh:mm tt"),
            MovieTitle = showTime.Movie?.Title,
            ShowDate = showTime.Date,
            ShowTime = showTime.Time
        });
    }

    // Hide part of the phone number
    private static string MaskPhoneNumber(string phoneNumber)
    {
        if (phoneNumber.Length <= 2)
        {
            return new string('*', phoneNumber.Length);
        }

        if (phoneNumber.Length <= 6)
        {
            return new string('*', phoneNumber.Length - 2)
                + phoneNumber[^2..];
        }

        return phoneNumber[..3]
            + new string('*', phoneNumber.Length - 6)
            + phoneNumber[^3..];
    }
}
