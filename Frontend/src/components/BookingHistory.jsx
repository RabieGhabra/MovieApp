import '../assets/css/components/BookingHistory.css';

function BookingHistory({ bookings }) {
    return (
        <section className="profile-section">
            <h3>My Bookings</h3>

            {bookings.length === 0 ? (
                <div className="no-bookings">
                    <h4>No bookings yet</h4>
                    <p>
                        Your movie bookings will appear here.
                    </p>
                </div>
            ) : (
                <div className="booking-list">
                    {bookings.map((booking) => (
                        <div
                            className="booking-card"
                            key={booking.bookingId}
                        >
                            <h4>{booking.movieTitle}</h4>

                            <p>
                                <strong>Show Date:</strong>{' '}
                                {booking.showDate}
                            </p>

                            <p>
                                <strong>Show Time:</strong>{' '}
                                {booking.showTime}
                            </p>

                            <p>
                                <strong>Tickets:</strong>{' '}
                                {booking.numberOfTickets}
                            </p>

                            <p>
                                <strong>Total Price:</strong>{' '}
                                {booking.totalPrice}
                            </p>

                            <p>
                                <strong>Booking Date:</strong>{' '}
                                {booking.bookingDate}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default BookingHistory;
