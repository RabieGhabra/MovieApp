namespace MovieApp.Models;

public class Booking
{
    public int Id { get; set; }

    public int? UserId { get; set; }
    public User? User { get; set; }

    public int ShowTimeId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public int NumberOfTickets { get; set; }
    public decimal TotalPrice { get; set; }
    public DateTime BookingDate { get; set; }

    public ShowTime? ShowTime { get; set; }
}