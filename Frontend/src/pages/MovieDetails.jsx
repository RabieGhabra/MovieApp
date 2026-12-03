import { useParams } from 'react-router-dom';
import { useMovieDetails } from '../hooks/useMovieDetails';

import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import MovieInfo from '../components/movie/MovieInfo';
import BookingForm from '../components/BookingForm';
import BackButton from '../components/layout/BackButton';

import '../assets/css/pages/MovieDetails.css';
import '../assets/css/pages/MovieInfo.css';

const formatDate = (date, options) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', options);

const formatTime = (time) => {
  if (!time) return '';

  // Handle both "19:00:00" and "7:00 PM"
  const value = String(time).trim();
  const match = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (!match) return value;

  const hours = Number(match[1]);
  const minutes = match[2];

  if (hours < 0 || hours > 23) return value;

  const period = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${minutes} ${period}`;
};

function MovieDetails() {
  const { slug } = useParams();

  const {
    movie,
    loading,
    error,
    selectedDate,
    setSelectedDate,
    selectedShowTime,
    setSelectedShowTime,
    availableDates,
    filteredShowTimes,
  } = useMovieDetails(slug);

  return (
    <div className="movie-details-page">
      <Header />

      <main className="movie-details-main">
        <BackButton />

        {loading && (
          <div className="movie-details-status">
            <div className="loader"></div>
            <p>Loading movie details...</p>
          </div>
        )}

        {!loading && error && (
          <div className="movie-details-status error">
            {error}
          </div>
        )}

        {!loading && !error && movie && (
          <>
            <MovieInfo movie={movie} />

            <section
              className="movie-details-showtimes"
              id="showtimes"
            >
              <h3>Select a Date</h3>

              {availableDates.length > 0 ? (
                <>
                  <div className="date-list">
                    {availableDates.map((date) => (
                      <button
                        key={date.value}
                        className={`date-card ${
                          selectedDate === date.value ? 'active' : ''
                        } ${date.special ? 'special-date' : ''}`}
                        onClick={() => {
                          setSelectedDate(date.value);
                          setSelectedShowTime(null);
                        }}
                      >
                        <span className="date-label">
                          {date.label}
                        </span>

                        {!date.special && (
                          <>
                            <strong className="date-day">
                              {date.day}
                            </strong>

                            <span className="date-month">
                              {date.month}
                            </span>
                          </>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="available-heading">
                    <div>
                      <h3>Available Times</h3>

                      <p>
                        {formatDate(selectedDate, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <span className="movie-count">
                      {filteredShowTimes.length}{' '}
                      {filteredShowTimes.length === 1
                        ? 'Showtime'
                        : 'Showtimes'}
                    </span>
                  </div>

                  <div className="movie-details-times">
                    {filteredShowTimes.map((showTime) => (
                      <button
                        key={showTime.id}
                        className={`movie-details-time ${
                          selectedShowTime?.id === showTime.id
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => setSelectedShowTime(showTime)}
                      >
                        <span className="time-value">
                          🕒 {formatTime(showTime.time)}
                        </span>

                        <span className="price-value">
                          💰 {Number(showTime.price).toFixed(2)}
                        </span>
                      </button>
                    ))}
                  </div>

                  {selectedShowTime && (
                    <div className="selected-showtime">
                      <div className="selected-showtime-info">
                        <p>
                          Selected date:{' '}
                          <strong>
                            {formatDate(selectedShowTime.date, {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </strong>
                        </p>

                        <p>
                          Selected time:{' '}
                          <strong>
                            {formatTime(selectedShowTime.time)}
                          </strong>
                        </p>

                        <p>
                          Ticket price:{' '}
                          <strong>
                            {Number(selectedShowTime.price).toFixed(2)}
                          </strong>
                        </p>
                      </div>

                      <BookingForm
                        key={selectedShowTime.id}
                        showTime={selectedShowTime}
                        movieTitle={movie.title}
                      />
                    </div>
                  )}
                </>
              ) : (
                <p>No showtimes available for this movie.</p>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default MovieDetails;
