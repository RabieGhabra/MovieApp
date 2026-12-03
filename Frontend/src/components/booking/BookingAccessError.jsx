export default function BookingAccessError({
  error,
  loading,
  onRetry,
  onCancel,
}) {
  return (
    <div className="booking-form">
      <p className="booking-error">{error}</p>

      <div className="booking-access-actions">
        <button
          type="button"
          className="book-now-button"
          onClick={onRetry}
          disabled={loading}
        >
          {loading ? 'Checking...' : 'Try Again'}
        </button>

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
