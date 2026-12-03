import { Link } from 'react-router-dom';

export default function BookingProfilePrompt({ returnTo, onCancel }) {
  return (
    <div className="booking-form booking-access">
      <p>
        Please complete your profile before proceeding
        with your booking.
      </p>

      <div className="booking-access-actions">
        <Link
          to="/profile"
          state={{ from: returnTo }}
          className="book-now-button"
        >
          Complete Profile
        </Link>

        <button
          type="button"
          className="booking-cancel-button"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
