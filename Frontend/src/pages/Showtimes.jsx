import { useNavigate } from 'react-router-dom';
import { useShowtimes } from '../hooks/useShowtimes';

import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

import '../assets/css/pages/Showtimes.css';

function createSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}


function formatTime(time) {
  if (!time) return '';

  const value = String(time).trim();

  // If the API already sends AM/PM, preserve it.
  const existingPeriod = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (existingPeriod) {
    return `${Number(existingPeriod[1])}:${existingPeriod[2]} ${existingPeriod[3].toUpperCase()}`;
  }

  // Convert 24-hour time to 12-hour time.
  const match = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (!match) return value;

  const hours = Number(match[1]);
  const minutes = match[2];

  if (hours < 0 || hours > 23) return value;

  const period = hours >= 12 ? 'PM' : 'AM';
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${minutes} ${period}`;
}


function Showtimes() {
  const navigate = useNavigate();

  const {
    dates,
    selectedDate,
    setSelectedDate,
    movies,
    loading,
    error,
  } = useShowtimes();

  return (
    <div className="showtimes-page">
      <Header />

      <main className="showtimes-main">
        <section className="showtimes-heading">
          <span className="showtimes-label">MOVIE SCHEDULE</span>
          <h2>View Times and Book</h2>
          <p>Choose a date and explore available movies and showtimes.</p>
        </section>

        <section className="date-section">
          <h3>Select a Date</h3>

          <div className="date-list">
            {dates.map((date) => (
              <button
                key={date.value}
                className={`date-card ${
                  selectedDate === date.value ? 'active' : ''
                } ${date.special ? 'special-date' : ''}`}
                onClick={() => setSelectedDate(date.value)}
              >
                <span className="date-label">{date.label}</span>

                {!date.special && (
                  <>
                    <strong className="date-day">{date.day}</strong>
                    <span className="date-month">{date.month}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="available-movies">
          <div className="available-heading">
            <div>
              <h3>Available Movies</h3>
              <p>
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  'en-GB',
                  {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }
                )}
              </p>
            </div>

            <span className="movie-count">
              {movies.length} {movies.length === 1 ? 'Movie' : 'Movies'}
            </span>
          </div>

          {loading && (
            <div className="showtimes-status">
              <div className="showtimes-loader"></div>
              <p>Loading showtimes...</p>
            </div>
          )}

          {!loading && error && (
            <div className="showtimes-status showtimes-error">
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && movies.length === 0 && (
            <div className="showtimes-status">
              <span className="empty-icon">🎬</span>
              <h4>No Movies Available</h4>
              <p>There are no available showtimes for this date.</p>
            </div>
          )}

          {!loading && !error && movies.length > 0 && (
            <div className="showtimes-movies">
              {movies.map((movie) => (
                <article
                  className="showtime-movie-card"
                  key={movie.id}
                  onClick={() =>
                    navigate(`/movies/${createSlug(movie.title)}`)
                  }
                  style={{ cursor: 'pointer' }}
                >
                  <div className="movie-icon">🎬</div>

                  <div className="showtime-movie-info">
                    <h4>{movie.title}</h4>
                    <p>{movie.description}</p>

                    <div className="showtime-movie-meta">
                      <span className="detail-item">
                        <span className="detail-icon">🎞️</span>
                        <strong>Genre:</strong> {movie.genre}
                      </span>

                      <span className="detail-item">
                        <span className="detail-icon">📅</span>
                        <strong>Release Year:</strong> {movie.releaseYear}
                      </span>
                    </div>
                  </div>

                  <div className="showtime-options">
                    <h5>Available Times</h5>

                    <div className="showtime-list">
                      {movie.showTimes?.map((showTime) => (
                        <div
                          className="showtime-item"
                          key={showTime.id}
                        >
                          <span className="showtime-time">
                            <span>🕒</span>{' '}
                            {formatTime(showTime.time)}
                          </span>

                          <span className="showtime-price">
                            <span>💰</span>{' '}
                            {Number(showTime.price).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Showtimes;
