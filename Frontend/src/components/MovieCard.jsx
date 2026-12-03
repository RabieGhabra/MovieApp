import '../assets/css/components/MovieCard.css';

function MovieCard({ movie }) {
  return (
    <article className="movie-card">
      <div className="movie-icon">
        🎬
      </div>

      <div className="movie-content">
        <div className="movie-heading">
          <h3>{movie.title}</h3>
        </div>

        <p className="movie-description">
          {movie.description}
        </p>

        <div className="movie-details">
          <span className="detail-item">
            <span className="detail-icon">🎞️</span>
            <strong>Genre:</strong> {movie.genre}
          </span>

          <span className="detail-item">
            <span className="detail-icon">📅</span>
            <strong>Release Year:</strong> {movie.releaseYear}
          </span>
        </div>

        <div className="show-times">
          <h4>
            <span>◷</span> Show Times
          </h4>

          {movie.showTimes?.length > 0 ? (
            <div className="times-list">
              {movie.showTimes.map((showTime) => (
                <span
                  className="time-badge"
                  key={showTime.id}
                >
                  <span>🗓️</span> {showTime.date}
                  <span>🕒</span> {showTime.time}
                  <span>💰</span>{' '}
                  {Number(showTime.price).toFixed(2)}
                </span>
              ))}
            </div>
          ) : (
            <p className="no-times">
              No show times available.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default MovieCard;