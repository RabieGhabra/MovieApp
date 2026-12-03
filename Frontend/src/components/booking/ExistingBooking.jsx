export default function ExistingBooking({
  existing,
  remainingTickets,
  additionalTickets,
  setAdditionalTickets,
  handleAdditionalTicketsChange,
  additionalTotal,
  error,
  loading,
  addTickets,
  closeExistingBooking,
  MAX_TICKETS,
}) {
  return (
    <div className="booking-existing">
      <h3>Existing Booking Found</h3>

      <div className="booking-existing-details">
        <p>
          {remainingTickets > 0
            ? existing.message
            : 'Your booking for this show time already exists.'}
        </p>

        <p>
          Existing tickets: <strong>{existing.numberOfTickets}</strong>
        </p>

        <p>
          Existing total:{' '}
          <strong>{Number(existing.totalPrice).toFixed(2)}</strong>
        </p>

        <p>
          Remaining tickets: <strong>{remainingTickets}</strong>
        </p>

        {existing.samePhone === false && (
          <p>
            Your existing booking uses a different phone number.
            The saved phone number will remain unchanged.
          </p>
        )}
      </div>

      {remainingTickets > 0 ? (
        <div>
          <div className="booking-field booking-additional-field">
            <label>Additional Tickets</label>

            <div className="ticket-counter">
              <button
                type="button"
                disabled={Number(additionalTickets) <= 1}
                onClick={() =>
                  setAdditionalTickets(
                    Math.max(1, Number(additionalTickets) - 1)
                  )
                }
              >
                −
              </button>

              <input
                type="number"
                min="1"
                max={remainingTickets}
                step="1"
                value={additionalTickets}
                onChange={handleAdditionalTicketsChange}
                onBlur={() => {
                  if (
                    additionalTickets === '' ||
                    Number(additionalTickets) < 1
                  ) {
                    setAdditionalTickets(1);
                  }
                }}
              />

              <button
                type="button"
                disabled={Number(additionalTickets) >= remainingTickets}
                onClick={() =>
                  setAdditionalTickets(
                    Math.min(
                      remainingTickets,
                      Number(additionalTickets) + 1
                    )
                  )
                }
              >
                +
              </button>
            </div>

            <small>
              You can add up to {remainingTickets} more tickets
            </small>
          </div>

          <div className="booking-total">
            <span>Additional Tickets Price</span>
            <strong>{additionalTotal.toFixed(2)}</strong>
          </div>

          {error && <p className="booking-error">{error}</p>}

          <button
            className="book-now-button"
            onClick={addTickets}
            disabled={loading}
          >
            {loading
              ? 'Processing...'
              : `Add ${additionalTickets} More Tickets`}
          </button>
        </div>
      ) : (
        <p className="booking-error booking-max-tickets">
          This booking has reached the maximum of {MAX_TICKETS} tickets.
        </p>
      )}

      {remainingTickets === 0 ? (
        <button
          type="button"
          className="book-now-button"
          onClick={closeExistingBooking}
        >
          Done
        </button>
      ) : (
        <button
          type="button"
          className="booking-cancel-button"
          onClick={closeExistingBooking}
          disabled={loading}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
