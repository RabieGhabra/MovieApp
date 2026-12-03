import { useEffect, useRef, useState } from 'react';

import { useAuth } from '../context/useAuth';
import useBooking from '../hooks/useBooking';
import useBookingAccess from '../hooks/useBookingAccess';
import usePendingBooking from '../hooks/usePendingBooking';

import BookingFields from './booking/BookingFields';
import ExistingBooking from './booking/ExistingBooking';
import BookingSuccess from './booking/BookingSuccess';
import BookingLoginPrompt from './booking/BookingLoginPrompt';
import BookingProfilePrompt from './booking/BookingProfilePrompt';
import BookingAccessError from './booking/BookingAccessError';

import '../assets/css/components/BookingForm.css';

export default function BookingForm({ showTime, movieTitle }) {
  const { token, isAuthenticated } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [formToken, setFormToken] = useState(null);

  const formRef = useRef(null);

  const returnTo = {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  };

  const {
    accessRequired,
    accessLoading,
    accessError,
    checkBookingAccess,
    clearAccess,
  } = useBookingAccess(token);

  const {
    setName,
    setPhone,
    ...booking
  } = useBooking(showTime, token);

  const {
    savePendingBooking,
    clearPendingBooking,
  } = usePendingBooking({
    showTimeId: showTime?.id,
    location: returnTo,
    isAuthenticated,
    token,
    checkBookingAccess,
    setName,
    setPhone,
    setFormToken,
    setShowForm,
    setShowLoginPrompt,
  });

  useEffect(() => {
    if (showForm || showLoginPrompt || accessRequired || accessError) {
      formRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [showForm, showLoginPrompt, accessRequired, accessError]);

  const handleBookNow = async () => {
    savePendingBooking();

    if (!isAuthenticated || !token) {
      setShowLoginPrompt(true);
      return;
    }

    setShowLoginPrompt(false);
    clearAccess();

    const profile = await checkBookingAccess();

    if (!profile) return;

    setName(profile.fullName);
    setPhone(profile.phoneNumber);

    setFormToken(token);
    setShowForm(true);
  };

  const handleCancel = () => {
    clearPendingBooking();

    setShowForm(false);
    setShowLoginPrompt(false);
    setFormToken(null);

    clearAccess();
    booking.resetBooking();
  };

  const canShowForm =
    showForm &&
    isAuthenticated &&
    token &&
    formToken === token;

  return (
    <div className="booking-container" ref={formRef}>

      {!canShowForm &&
        !showLoginPrompt &&
        !accessRequired &&
        !accessError &&
        !booking.success &&
        !booking.existing && (
          <button
            type="button"
            className="book-now-button"
            onClick={handleBookNow}
            disabled={accessLoading}
          >
            {accessLoading ? 'Checking...' : 'Book Now'}
          </button>
        )}

      {showLoginPrompt && !isAuthenticated && (
        <BookingLoginPrompt
          returnTo={returnTo}
          onCancel={handleCancel}
        />
      )}

      {isAuthenticated && accessRequired === 'profile' && (
        <BookingProfilePrompt
          returnTo={returnTo}
          onCancel={handleCancel}
        />
      )}

      {accessError && (
        <BookingAccessError
          error={accessError}
          loading={accessLoading}
          onRetry={handleBookNow}
          onCancel={handleCancel}
        />
      )}

      {canShowForm && !booking.success && (
        <div className="booking-form">
          <h3>Complete Your Booking</h3>

          {!booking.existing ? (
            <BookingFields
              name={booking.name}
              setName={setName}
              phone={booking.phone}
              setPhone={setPhone}
              tickets={booking.tickets}
              setTickets={booking.setTickets}
              handleTicketsChange={booking.handleTicketsChange}
              total={booking.total}
              error={booking.error}
              setError={booking.setError}
              loading={booking.loading}
              submitBooking={booking.submitBooking}
              MAX_TICKETS={booking.MAX_TICKETS}
            />
          ) : (
            <ExistingBooking
              existing={booking.existing}
              remainingTickets={booking.remainingTickets}
              additionalTickets={booking.additionalTickets}
              setAdditionalTickets={booking.setAdditionalTickets}
              handleAdditionalTicketsChange={
                booking.handleAdditionalTicketsChange
              }
              additionalTotal={booking.additionalTotal}
              error={booking.error}
              loading={booking.loading}
              addTickets={booking.addTickets}
              closeExistingBooking={handleCancel}
              MAX_TICKETS={booking.MAX_TICKETS}
            />
          )}

          {!booking.existing && (
            <button
              type="button"
              className="booking-cancel-button"
              onClick={handleCancel}
              disabled={booking.loading}
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {booking.success && isAuthenticated && (
        <BookingSuccess
          success={booking.success}
          movieTitle={movieTitle}
          onDone={handleCancel}
        />
      )}
    </div>
  );
}
