export default function BookingSuccess({
  success,
  movieTitle,
  onDone,
}) {
  return (
    <div className="booking-success">
      <h3>✓ Booking Successful!</h3>

      <div className="booking-success-details">
        <p>
          Movie Name:{' '}
          <strong>{success.movieTitle || movieTitle}</strong>
        </p>

        <p>
          Number of Tickets:{' '}
          <strong>{success.numberOfTickets}</strong>
        </p>

        <p>
          Total Price:{' '}
          <strong>{Number(success.totalPrice).toFixed(2)}</strong>
        </p>
      </div>

      <button
        type="button"
        className="book-now-button"
        onClick={onDone}
      >
        Done
      </button>
    </div>
  );
}
