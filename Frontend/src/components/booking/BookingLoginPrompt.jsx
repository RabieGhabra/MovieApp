import { Link } from 'react-router-dom';

export default function BookingLoginPrompt({ returnTo, onCancel }) {
  return (
    <div className="booking-form booking-access">
      <p>
        To complete your booking, please create an account
        or log in if you already have one.
      </p>

      <div className="booking-access-actions booking-login-actions">
        <div className="booking-login-links">
          <Link
            to="/register"
            state={{ from: returnTo }}
            className="book-now-button"
          >
            Create Account
          </Link>

          <span className="booking-or">OR</span>

          <Link
            to="/login"
            state={{ from: returnTo }}
            className="booking-cancel-button"
          >
            Log In
          </Link>
        </div>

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
