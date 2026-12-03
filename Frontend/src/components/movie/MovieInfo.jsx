function MovieInfo({ movie }) {
  return (
    <section className="movie-details-info">
      <div className="movie-icon">🎬</div>

      <div>
        <span className="movie-details-label">
          MOVIE DETAILS
        </span>

        <h2>{movie.title}</h2>

        <p className="movie-description">
          {movie.description || 'No description available.'}
        </p>

        <div className="movie-details-meta">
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
    </section>
  );
}

export default MovieInfo;
