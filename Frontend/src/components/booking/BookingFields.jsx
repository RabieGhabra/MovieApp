export default function BookingFields({
  name,
  setName,
  phone,
  setPhone,
  tickets,
  setTickets,
  handleTicketsChange,
  total,
  error,
  setError,
  loading,
  submitBooking,
  MAX_TICKETS,
}) {
  return (
    <form onSubmit={submitBooking}>
      <div className="booking-field">
        <label>Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          placeholder="Enter your full name"
          minLength="2"
          maxLength="100"
          pattern="[A-Za-z]+( [A-Za-z]+)*"
          title="Enter 2 to 100 English letters with single spaces only."
          required
        />
      </div>

      <div className="booking-field">
        <label>Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError('');
          }}
          placeholder="Enter your Phone Number"
          minLength="7"
          maxLength="16"
          pattern="\+?[0-9]{7,15}"
          title="Enter 7 to 15 digits. You may start with +."
          required
        />
      </div>

      <div className="booking-field">
        <label>Number of Tickets</label>

        <div className="ticket-counter">
          <button
            type="button"
            disabled={Number(tickets) <= 1}
            onClick={() =>
              setTickets(Math.max(1, Number(tickets) - 1))
            }
          >
            −
          </button>

          <input
            type="number"
            min="1"
            max={MAX_TICKETS}
            step="1"
            value={tickets}
            onChange={handleTicketsChange}
            onBlur={() => {
              if (tickets === '' || Number(tickets) < 1) {
                setTickets(1);
              }
            }}
            required
          />

          <button
            type="button"
            disabled={Number(tickets) >= MAX_TICKETS}
            onClick={() =>
              setTickets(Math.min(MAX_TICKETS, Number(tickets) + 1))
            }
          >
            +
          </button>
        </div>

        <small>Maximum {MAX_TICKETS} tickets per booking</small>
      </div>

      <div className="booking-total">
        <span>Total Price</span>
        <strong>{total.toFixed(2)}</strong>
      </div>

      {error && <p className="booking-error">{error}</p>}

      <button
        type="submit"
        className="book-now-button"
        disabled={loading}
      >
        {loading ? 'Processing...' : 'Confirm Booking'}
      </button>
    </form>
  );
}
